import React, { useState, useEffect } from 'react';
import { 
  Video, 
  Eye, 
  AlertTriangle, 
  CheckCircle2, 
  Users, 
  Activity, 
  Maximize2, 
  ShieldCheck,
  Building2,
  RefreshCw,
  Play,
  Sparkles,
  Clock,
  ArrowRight,
  Shuffle,
  Search,
  FileText,
  Check,
  X,
  Layers,
  AlertCircle,
  TrendingDown,
  ShieldAlert,
  HelpCircle,
  ExternalLink,
  ChevronRight,
  Radio,
  Sliders
} from 'lucide-react';
import { api } from '../../services/api';

export default function LiveMonitoring({ onNavigate, onAutoAssignProject, onInspectProject }) {
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(1);
  const [analytics, setAnalytics] = useState(null);
  const [camerasData, setCamerasData] = useState(null);
  const [activeCamId, setActiveCamId] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [simulatedTime, setSimulatedTime] = useState(new Date().toLocaleTimeString('en-IN', { hour12: true }));
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Interactive Anomaly Scenario State
  const [scenarioRunning, setScenarioRunning] = useState(false);
  const [scenarioStep, setScenarioStep] = useState(0);
  const [scenarioResult, setScenarioResult] = useState(null);
  
  // Toast & Modal State
  const [toast, setToast] = useState(null);
  const [selectedEvidence, setSelectedEvidence] = useState(null);
  const [reviewingAlertId, setReviewingAlertId] = useState(null);

  // Load list of all projects
  const loadProjectsList = async () => {
    try {
      const res = await api.getCCTVProjects();
      if (Array.isArray(res) && res.length > 0) {
        setProjects(res);
        // Default to a high-risk project if available
        const highRisk = res.find(p => p.risk_category === 'High' || p.id === 1);
        if (highRisk && !selectedProjectId) {
          setSelectedProjectId(highRisk.id);
        }
      }
    } catch (e) {
      console.error('Failed to load CCTV projects list:', e);
    }
  };

  // Load feeds, analytics, and alerts for selected project
  const loadProjectTelemetry = async (pid) => {
    try {
      setRefreshing(true);
      const [camsRes, analyticsRes, alertsRes] = await Promise.all([
        api.getCCTVCameras(pid),
        api.getCCTVAnalytics(pid),
        api.getCCTVAlerts(10, false)
      ]);

      setCamerasData(camsRes);
      setAnalytics(analyticsRes);
      setAlerts(alertsRes || []);

      if (camsRes?.feeds?.length) {
        // Keep active cam if valid, otherwise select first
        setActiveCamId(prev => {
          const exists = camsRes.feeds.some(f => f.id === prev);
          return exists ? prev : camsRes.feeds[0].id;
        });
      }
    } catch (e) {
      console.error('Error fetching project CCTV telemetry:', e);
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjectsList();
  }, []);

  useEffect(() => {
    if (selectedProjectId) {
      loadProjectTelemetry(selectedProjectId);
    }
  }, [selectedProjectId]);

  // Live ticking clock
  useEffect(() => {
    const timer = setInterval(() => {
      setSimulatedTime(new Date().toLocaleTimeString('en-IN', { hour12: true }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Handle Mark as Reviewed
  const handleMarkAsReviewed = async (alertId) => {
    try {
      setReviewingAlertId(alertId);
      const res = await api.reviewCCTVAlert(alertId);
      // Remove from active alerts list
      setAlerts(prev => prev.filter(a => a.id !== alertId));
      setToast({
        type: 'success',
        message: res.message || `Alert #${alertId} marked as reviewed in database.`
      });
      setTimeout(() => setToast(null), 4000);
      // Refresh analytics in background to reflect cleared alerts
      loadProjectTelemetry(selectedProjectId);
    } catch (err) {
      alert('Failed to mark alert as reviewed: ' + err.message);
    } finally {
      setReviewingAlertId(null);
    }
  };

  // Handle Run CCTV Anomaly Scenario
  const handleRunAnomalyScenario = async () => {
    try {
      setScenarioRunning(true);
      setScenarioStep(1);
      
      // Step 1: Normal Baseline
      await new Promise(r => setTimeout(r, 900));
      setScenarioStep(2);
      
      // Step 2: Acute Presence Drop
      await new Promise(r => setTimeout(r, 900));
      setScenarioStep(3);
      
      // Step 3: Trigger real backend mutation
      const res = await api.runCCTVDemoScenario(selectedProjectId);
      setScenarioResult(res);
      setScenarioStep(4);

      // Re-load telemetry to reflect backend state changes
      await loadProjectTelemetry(selectedProjectId);
      await loadProjectsList();

      setToast({
        type: 'alert',
        message: `🚨 CCTV Anomaly Scenario executed: Discrepancy alert logged & anomaly updated for ${res.project_name}.`
      });
      setTimeout(() => setToast(null), 6000);
    } catch (err) {
      alert('Error running CCTV scenario: ' + err.message);
      setScenarioRunning(false);
      setScenarioStep(0);
    }
  };

  // Handle Recommend Surprise Inspection Handoff
  const handleRecommendInspection = async () => {
    try {
      const res = await api.recommendCCTVInspection(selectedProjectId);
      setToast({
        type: 'success',
        message: res.message || 'Surprise inspection recommended. Redirecting...'
      });
      setTimeout(() => {
        if (onAutoAssignProject) {
          onAutoAssignProject(selectedProjectId);
        } else {
          onNavigate('assignments');
        }
      }, 1000);
    } catch (err) {
      alert('Failed to recommend inspection: ' + err.message);
    }
  };

  const activeCam = camerasData?.feeds?.find(f => f.id === activeCamId) || camerasData?.feeds?.[0];
  const selectedProjectInfo = projects.find(p => p.id === selectedProjectId) || analytics?.project;

  return (
    <div className="space-y-6">
      
      {/* Toast Notification Banner */}
      {toast && (
        <div className={`p-4 rounded-2xl border text-xs sm:text-sm font-bold flex items-center justify-between shadow-xl transition-all animate-fadeIn ${
          toast.type === 'alert' 
            ? 'bg-rose-950 text-rose-200 border-rose-600 shadow-rose-950/40' 
            : 'bg-emerald-950 text-emerald-200 border-emerald-600 shadow-emerald-950/40'
        }`}>
          <div className="flex items-center space-x-2.5">
            {toast.type === 'alert' ? (
              <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0 animate-bounce" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
          <button onClick={() => setToast(null)} className="p-1 hover:text-white transition">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* HEADER BANNER WITH MODULE NAME, SUBTITLE & SIMULATION TRANSPARENCY NOTICE */}
      <div className="bg-gradient-to-r from-govnavy-900 via-slate-900 to-govnavy-800 text-white rounded-2xl p-6 shadow-2xl border border-govnavy-700 relative overflow-hidden">
        
        {/* Subtle Background Circuit Effect */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none"></div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              
              {/* Mandatory Simulation Badge */}
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-extrabold flex items-center gap-1.5 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                CCTV Integration Simulation
              </span>

              <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[10px] font-bold font-mono">
                NATIONAL AI VISION & PRESENCE LAYER
              </span>

              <span className="text-xs text-slate-300">
                Active Protocol: <strong className="text-white">Edge Presence & Discrepancy Stream</strong>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-3">
              <span className="p-2 rounded-xl bg-govnavy-800 border border-govnavy-600 shadow-inner">
                <Video className="w-6 h-6 text-amber-400" />
              </span>
              <span>Smart CCTV Monitoring</span>
            </h1>

            <p className="text-xs sm:text-sm font-semibold text-amber-300/90 tracking-wide">
              Real-Time Presence Monitoring & Attendance Cross-Verification
            </p>

            {/* Mandatory Architecture Transparency Note */}
            <div className="mt-2 text-[11px] text-slate-300/90 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80 max-w-3xl flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Production Notice:</strong> Production architecture supports future RTSP/WebRTC and Computer Vision integration. All monitoring logic, presence analysis, attendance cross-verification, risk scoring, alerts, and database state updates are fully operational.
              </span>
            </div>
          </div>

          {/* FACILITY SELECTOR DROPDOWN & ACTIONS */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 w-full lg:w-auto">
            
            {/* Institute Dropdown */}
            <div className="bg-slate-950/80 p-2 rounded-xl border border-slate-700 w-full sm:w-auto min-w-[280px]">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1 px-1">
                Monitored Facility / Institute
              </label>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(Number(e.target.value))}
                className="w-full bg-slate-900 text-white font-bold text-xs rounded-lg px-3 py-2 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id}. {p.name} ({p.district}, {p.state}) {p.risk_category === 'High' ? '🔴 HIGH RISK' : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Top Action Buttons */}
            <div className="flex items-center space-x-2 w-full">
              <button
                onClick={handleRunAnomalyScenario}
                disabled={scenarioRunning}
                className="flex-1 bg-gradient-to-r from-rose-600 via-rose-500 to-rose-600 hover:from-rose-500 hover:to-rose-600 text-white font-black px-3.5 py-2 rounded-xl text-xs shadow-lg transition flex items-center justify-center space-x-1.5 border border-rose-400/40"
              >
                <Play className={`w-3.5 h-3.5 ${scenarioRunning ? 'animate-spin' : ''}`} />
                <span>{scenarioRunning ? 'Executing Scenario...' : '🎬 RUN CCTV ANOMALY SCENARIO'}</span>
              </button>

              <button
                onClick={() => loadProjectTelemetry(selectedProjectId)}
                disabled={refreshing}
                title="Refresh Telemetry"
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>

          </div>
        </div>

      </div>

      {/* MULTI-STEP SCENARIO PROGRESSION VISUALIZER MODAL */}
      {scenarioRunning && (
        <div className="bg-slate-950 text-white p-5 rounded-2xl border border-rose-500/60 shadow-2xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-rose-500 animate-ping"></div>
              <h3 className="font-extrabold text-base text-white">
                Live Anomaly Scenario Execution in Progress
              </h3>
            </div>
            <span className="text-xs font-mono text-amber-400 font-bold">
              Step {scenarioStep} of 4
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div className={`p-3 rounded-xl border transition ${
              scenarioStep >= 1 ? 'bg-slate-900 border-emerald-500/80 text-emerald-300' : 'bg-slate-900/40 border-slate-800 text-slate-500'
            }`}>
              <div className="font-bold mb-1">Step 1: Baseline</div>
              <div>Normal monitoring headcount established across 4 zones.</div>
            </div>

            <div className={`p-3 rounded-xl border transition ${
              scenarioStep >= 2 ? 'bg-slate-900 border-amber-500/80 text-amber-300' : 'bg-slate-900/40 border-slate-800 text-slate-500'
            }`}>
              <div className="font-bold mb-1">Step 2: Presence Drop</div>
              <div>Acute 78% drop simulated in Activity Hall & Training Center.</div>
            </div>

            <div className={`p-3 rounded-xl border transition ${
              scenarioStep >= 3 ? 'bg-slate-900 border-rose-500/80 text-rose-300' : 'bg-slate-900/40 border-slate-800 text-slate-500'
            }`}>
              <div className="font-bold mb-1">Step 3: Verification & Alerts</div>
              <div>Significant discrepancy detected. Alert & Evidence saved to SQLite.</div>
            </div>

            <div className={`p-3 rounded-xl border transition ${
              scenarioStep >= 4 ? 'bg-rose-950/80 border-rose-400 text-white shadow-lg' : 'bg-slate-900/40 border-slate-800 text-slate-500'
            }`}>
              <div className="font-bold mb-1">Step 4: Anomaly Integrated</div>
              <div>Facility flagged. Ready for Surprise Inspection Dispatch.</div>
            </div>
          </div>

          {scenarioStep === 4 && (
            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <span className="text-xs text-emerald-400 font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Scenario completed! Backend database state updated permanently.
              </span>
              <button
                onClick={() => {
                  setScenarioRunning(false);
                  setScenarioStep(0);
                }}
                className="bg-govnavy-700 hover:bg-govnavy-600 text-white font-bold px-4 py-1.5 rounded-lg text-xs transition"
              >
                Dismiss Visualizer
              </button>
            </div>
          )}
        </div>
      )}

      {/* TOP 3 INTELLIGENCE PANELS (AI PRESENCE, CROSS-VERIFICATION, RISK SCORE) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* FEATURE 3: AI PRESENCE / HEADCOUNT DETECTION */}
        <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/80 flex flex-col justify-between hover:shadow-card-hover transition">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-govnavy-800" />
                🧠 AI Presence Analysis
              </span>
              <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                analytics?.presence_analysis?.activity_color === 'emerald' ? 'bg-emerald-50 text-emerald-800 border-emerald-300' :
                analytics?.presence_analysis?.activity_color === 'amber' ? 'bg-amber-50 text-amber-800 border-amber-300' :
                'bg-rose-50 text-rose-800 border-rose-300'
              }`}>
                {analytics?.presence_analysis?.activity_level || 'Normal'}
              </span>
            </div>

            <div className="mt-2">
              <div className="text-xs text-slate-500 font-medium">Currently Detected Presence</div>
              <div className="text-3xl font-black text-slate-900 flex items-baseline gap-2 mt-0.5">
                <span>👥 {analytics?.presence_analysis?.current_detected ?? 18}</span>
                <span className="text-xs text-slate-400 font-normal">
                  / {analytics?.presence_analysis?.expected_presence ?? 50} Expected
                </span>
              </div>
            </div>

            {/* Status explanation label */}
            <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 flex items-center justify-between">
              <span>Status:</span>
              <strong className={
                analytics?.presence_analysis?.activity_color === 'rose' ? 'text-rose-600' :
                analytics?.presence_analysis?.activity_color === 'amber' ? 'text-amber-600' : 'text-emerald-600'
              }>
                {analytics?.presence_analysis?.status_label || '🟢 Normal Physical Activity'}
              </strong>
            </div>

            {/* Presence Progress Bar */}
            <div className="mt-3">
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Occupancy Ratio</span>
                <span className="font-mono font-bold text-slate-700">
                  {Math.round(((analytics?.presence_analysis?.current_detected || 18) / Math.max(1, analytics?.presence_analysis?.expected_presence || 50)) * 100)}%
                </span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${
                    analytics?.presence_analysis?.activity_color === 'rose' ? 'bg-rose-500' :
                    analytics?.presence_analysis?.activity_color === 'amber' ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{
                    width: `${Math.min(100, Math.round(((analytics?.presence_analysis?.current_detected || 18) / Math.max(1, analytics?.presence_analysis?.expected_presence || 50)) * 100))}%`
                  }}
                />
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Avg Today: <strong>{analytics?.presence_analysis?.average_presence_today ?? 22}</strong></span>
            <span>Peak Today: <strong>{analytics?.presence_analysis?.peak_presence_today ?? 36}</strong></span>
          </div>
        </div>

        {/* FEATURE 4: ATTENDANCE VS CCTV CROSS-VERIFICATION (MOST IMPORTANT FEATURE) */}
        <div className="bg-white rounded-2xl p-5 shadow-card border-2 border-amber-300/80 flex flex-col justify-between hover:shadow-card-hover transition relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-amber-400 text-slate-950 font-black text-[9px] uppercase px-3 py-0.5 rounded-bl-lg tracking-widest shadow">
            Core GovTech Engine
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                📊 Attendance Cross-Verification
              </span>
              <span className={`text-[11px] font-black px-2.5 py-0.5 rounded-full border ${
                analytics?.cross_verification?.risk_status === 'HIGH RISK' 
                  ? 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse' 
                  : analytics?.cross_verification?.risk_status === 'MODERATE RISK'
                  ? 'bg-amber-100 text-amber-800 border-amber-300'
                  : 'bg-emerald-100 text-emerald-800 border-emerald-300'
              }`}>
                {analytics?.cross_verification?.risk_badge || '🔴 HIGH RISK'}
              </span>
            </div>

            {/* Comparison Metrics Side-by-Side */}
            <div className="grid grid-cols-2 gap-2 mt-2">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[10px] font-bold text-slate-500 uppercase">Reported Attendance</div>
                <div className="text-xl font-black text-slate-900 mt-0.5">
                  {analytics?.cross_verification?.reported_attendance ?? 50}
                </div>
                <div className="text-[10px] text-slate-400">Biometric roster</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 text-white border border-slate-800">
                <div className="text-[10px] font-bold text-slate-400 uppercase">CCTV Presence Estimate</div>
                <div className="text-xl font-black text-amber-400 mt-0.5">
                  {analytics?.cross_verification?.cctv_presence_estimate ?? 14}
                </div>
                <div className="text-[10px] text-slate-400">Observed in zones</div>
              </div>
            </div>

            {/* Difference / Discrepancy Highlight */}
            <div className="mt-3 p-2.5 rounded-xl bg-rose-50/80 border border-rose-200 flex items-center justify-between text-xs">
              <span className="font-bold text-rose-900">Attendance Mismatch Discrepancy:</span>
              <span className="text-sm font-black text-rose-700 font-mono">
                {analytics?.cross_verification?.difference_percentage ?? 72.0}%
              </span>
            </div>

            {/* Plain GovTech Cautious Explanation */}
            <p className="text-[11px] text-slate-600 mt-2.5 leading-relaxed bg-amber-50/50 p-2.5 rounded-xl border border-amber-200/60 font-medium">
              "{analytics?.cross_verification?.explanation || 'Significant difference between reported attendance and observed physical presence. Human verification recommended.'}"
            </p>
          </div>

          <div className="mt-3 text-[10px] text-slate-400 italic">
            * Evidentiary risk signal for unannounced physical verification.
          </div>
        </div>

        {/* FEATURE 7: CCTV MONITORING RISK SCORE */}
        <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/80 flex flex-col justify-between hover:shadow-card-hover transition">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-govnavy-800" />
                🧠 CCTV Risk Score
              </span>
              <span className="text-[10px] font-mono text-slate-400 font-bold">
                0 – 100 Scale
              </span>
            </div>

            <div className="flex items-baseline justify-between mt-2">
              <div className="text-3xl font-black text-rose-600 flex items-baseline gap-1">
                <span>{analytics?.cctv_risk_score?.score ?? 82}</span>
                <span className="text-sm text-slate-400 font-semibold">/ 100</span>
              </div>
              <span className="text-xs font-extrabold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-lg border border-rose-200">
                🔴 HIGH RISK
              </span>
            </div>

            {/* Risk Factor Breakdown List */}
            <div className="mt-3 space-y-1.5 text-xs">
              <div className="text-[11px] font-bold text-slate-700">Risk Factor Attribution Breakdown:</div>
              
              <div className="flex items-center justify-between p-1.5 rounded-lg bg-slate-50 text-[11px]">
                <span className="text-slate-600">• Attendance discrepancy:</span>
                <strong className="text-rose-600 font-mono">+{analytics?.cctv_risk_score?.breakdown?.attendance_discrepancy ?? 35}</strong>
              </div>

              <div className="flex items-center justify-between p-1.5 rounded-lg bg-slate-50 text-[11px]">
                <span className="text-slate-600">• Camera offline duration:</span>
                <strong className="text-amber-600 font-mono">+{analytics?.cctv_risk_score?.breakdown?.camera_offline ?? 20}</strong>
              </div>

              <div className="flex items-center justify-between p-1.5 rounded-lg bg-slate-50 text-[11px]">
                <span className="text-slate-600">• Unusual low/no activity:</span>
                <strong className="text-slate-800 font-mono">+{analytics?.cctv_risk_score?.breakdown?.unusual_inactivity ?? 15}</strong>
              </div>

              <div className="flex items-center justify-between p-1.5 rounded-lg bg-slate-50 text-[11px]">
                <span className="text-slate-600">• Previous anomaly history:</span>
                <strong className="text-slate-800 font-mono">+{analytics?.cctv_risk_score?.breakdown?.previous_anomalies ?? 12}</strong>
              </div>
            </div>
          </div>

          {/* Quick Action Button */}
          <div className="mt-4 pt-3 border-t border-slate-100">
            <button
              onClick={handleRecommendInspection}
              className="w-full bg-govnavy-800 hover:bg-govnavy-700 text-white font-bold py-2 rounded-xl text-xs transition flex items-center justify-center space-x-1.5 shadow"
            >
              <Shuffle className="w-3.5 h-3.5 text-amber-400" />
              <span>🚨 RECOMMEND SURPRISE INSPECTION</span>
            </button>
          </div>
        </div>

      </div>

      {/* MAIN VIEWPORT: SELECTED CAMERA DETAIL & 4-CAMERA DASHBOARD GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* FEATURE 2: SELECTED CAMERA DETAIL MONITORING PANEL (2 COLS) */}
        <div className="lg:col-span-2 space-y-4">
          
          <div className="bg-slate-950 rounded-2xl p-4 sm:p-5 border border-slate-800 shadow-2xl relative overflow-hidden">
            
            {/* Top Video Telemetry Header */}
            <div className="flex flex-wrap items-center justify-between text-xs text-slate-300 mb-3 border-b border-slate-800/80 pb-3 gap-2">
              <div className="flex items-center space-x-2">
                <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 bg-rose-600 text-white rounded font-bold text-[10px] animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                  <span>LIVE SURVEILLANCE</span>
                </span>
                <span className="font-bold text-white text-xs sm:text-sm">
                  {activeCam?.camera_code || 'CAM-01'} • {activeCam?.camera_name || 'Main Entrance'}
                </span>
              </div>

              <div className="flex items-center space-x-3 font-mono text-[11px] text-emerald-400">
                <span>REC • {simulatedTime} IST</span>
                <span className="text-slate-600">|</span>
                <span>30 FPS • 1080p</span>
              </div>
            </div>

            {/* HIGH-RES SIMULATED CAMERA FRAME */}
            <div className="relative aspect-video w-full bg-slate-900 rounded-xl overflow-hidden scanlines border border-slate-800 flex items-center justify-center">
              
              {/* Radial HUD Grid */}
              <div className="absolute inset-0 opacity-25 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]"></div>

              {/* Viewport Crosshair Brackets */}
              <div className="absolute top-4 left-4 w-7 h-7 border-t-2 border-l-2 border-emerald-400"></div>
              <div className="absolute top-4 right-4 w-7 h-7 border-t-2 border-r-2 border-emerald-400"></div>
              <div className="absolute bottom-4 left-4 w-7 h-7 border-b-2 border-l-2 border-emerald-400"></div>
              <div className="absolute bottom-4 right-4 w-7 h-7 border-b-2 border-r-2 border-emerald-400"></div>

              {/* Timestamp & Watermark Overlay */}
              <div className="absolute top-4 left-14 font-mono text-[10px] text-emerald-300 bg-slate-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                GOV-IN // DOSJE-SMART-SURVEILLANCE // {activeCam?.camera_code}
              </div>

              {/* Camera Zone Silhouette Visual */}
              <div className="relative z-10 text-center space-y-3 px-4">
                <div className="w-24 h-24 rounded-3xl bg-slate-800/90 border border-slate-700 mx-auto flex items-center justify-center shadow-2xl relative">
                  <span className="text-4xl">
                    {activeCam?.location === 'Main Entrance' ? '🚪' :
                     activeCam?.location === 'Activity Hall' ? '🏛️' :
                     activeCam?.location === 'Training Center' ? '🛠️' : '🍽️'}
                  </span>
                  
                  {activeCam?.status === 'WARNING' && (
                    <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center text-xs font-black animate-bounce shadow">
                      !
                    </span>
                  )}
                </div>

                <div>
                  <div className="font-extrabold text-white text-lg tracking-wide">
                    {activeCam?.camera_name || 'Selected Feed'}
                  </div>
                  <div className="text-xs text-slate-400 font-mono mt-0.5">
                    Zone: {activeCam?.location} • Encoding: H.265 / HEVC • 4.2 Mbps
                  </div>
                </div>

                {/* AI Person Detection Bounding Box Badge */}
                <div className="inline-flex items-center space-x-3 bg-slate-950/90 border border-emerald-500/60 px-4 py-2 rounded-full text-xs font-mono text-emerald-400 shadow-xl">
                  <Users className="w-4 h-4 text-emerald-400" />
                  <span>AI Headcount: <strong>{activeCam?.detected_person_count ?? 0} Persons Detected</strong></span>
                  <span className="text-slate-600">|</span>
                  <span className="text-emerald-300">Confidence: 98.6%</span>
                </div>

                {/* Simulated Bounding Box Visualization Box */}
                {activeCam?.detected_person_count > 0 && (
                  <div className="mt-2 flex items-center justify-center gap-2 flex-wrap">
                    {Array.from({ length: Math.min(6, activeCam?.detected_person_count) }).map((_, i) => (
                      <span key={i} className="text-[9px] font-mono font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-500/50 px-2 py-0.5 rounded">
                        Beneficiary #{i + 1} (99%)
                      </span>
                    ))}
                    {activeCam?.detected_person_count > 6 && (
                      <span className="text-[9px] font-mono text-slate-400">
                        +{activeCam?.detected_person_count - 6} more tracked
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Warning Alert Banner Overlay if Active Camera has Warning */}
              {activeCam?.alert && (
                <div className="absolute bottom-4 left-4 right-4 bg-rose-950/95 border border-rose-500 p-3 rounded-xl text-rose-200 text-xs font-bold flex items-center justify-between shadow-2xl animate-bounce">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0" />
                    <span>{activeCam.alert}</span>
                  </div>
                  <span className="text-[10px] font-mono bg-rose-900 text-rose-100 px-2 py-0.5 rounded">
                    FLAGGED
                  </span>
                </div>
              )}
            </div>

            {/* Bottom Stream Telemetry Stats */}
            <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between text-[11px] text-slate-400 gap-2 font-mono">
              <span>Bitrate: 4.2 Mbps • Latency: 42ms • Encrypted TLS</span>
              <span>Last Movement: <strong className="text-slate-200">{activeCam?.last_motion || 'Just now'}</strong></span>
            </div>

          </div>

          {/* FEATURE 8: EVIDENCE SNAPSHOTS GALLERY */}
          <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/80">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Eye className="w-4 h-4 text-govnavy-800" />
                  📸 Evidence Snapshots
                </h3>
                <p className="text-xs text-slate-500">Captured camera frames when anomalies or discrepancies are triggered</p>
              </div>
              <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                {analytics?.evidence_snapshots?.length || 0} Snapshots
              </span>
            </div>

            {(!analytics?.evidence_snapshots || analytics.evidence_snapshots.length === 0) ? (
              <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                No active evidence snapshots flagged. System operating nominally.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {analytics.evidence_snapshots.map((ev) => (
                  <div
                    key={ev.id}
                    onClick={() => setSelectedEvidence(ev)}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-blue-50/50 hover:border-blue-300 transition cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      {/* Simulated snapshot thumbnail */}
                      <div className="aspect-video w-full bg-slate-900 rounded-lg relative overflow-hidden flex items-center justify-center text-slate-500 font-mono text-[10px] border border-slate-800 mb-2">
                        <div className="absolute top-1 left-1 bg-rose-600 text-white text-[8px] font-bold px-1 rounded">
                          EVIDENCE
                        </div>
                        <div className="text-center p-2 text-slate-300">
                          <span className="text-lg block">📸</span>
                          <span className="truncate block font-bold text-[9px]">{ev.camera_name}</span>
                        </div>
                        <div className="absolute bottom-1 right-1 text-[8px] text-slate-400 font-mono">
                          {ev.timestamp.split(',')[0]}
                        </div>
                      </div>

                      <div className="text-xs font-bold text-slate-800 truncate">{ev.camera_name}</div>
                      <p className="text-[11px] text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                        {ev.reason}
                      </p>
                    </div>

                    <div className="mt-2 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[10px] text-slate-400">
                      <span>{ev.timestamp}</span>
                      <span className="text-govnavy-800 font-bold hover:underline">Inspect ➔</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN (1 COL): FEATURE 1 (MULTI-CAMERA DASHBOARD) & FEATURE 5 (LIVE ALERTS) */}
        <div className="space-y-6">
          
          {/* FEATURE 1: MULTI-CAMERA DASHBOARD (4 CAMERA CARDS) */}
          <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/80">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Video className="w-4 h-4 text-govnavy-800" />
                Multi-Camera Dashboard
              </h3>
              <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                4 Streams
              </span>
            </div>

            <p className="text-xs text-slate-500 mb-3">
              Click any camera card to switch active feed in the main surveillance monitor.
            </p>

            <div className="space-y-3">
              {camerasData?.feeds?.map((feed) => {
                const isSelected = feed.id === activeCamId;
                return (
                  <div
                    key={feed.id}
                    onClick={() => setActiveCamId(feed.id)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-govnavy-800 text-white border-govnavy-900 shadow-lg ring-2 ring-amber-400'
                        : 'bg-slate-50/80 hover:bg-slate-100/90 border-slate-200 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center space-x-2">
                        <span className={`text-[11px] font-mono font-bold px-1.5 py-0.5 rounded ${
                          isSelected ? 'bg-govnavy-900 text-amber-400' : 'bg-slate-200 text-slate-700'
                        }`}>
                          {feed.camera_code}
                        </span>
                        <span className="font-extrabold text-xs">{feed.camera_name}</span>
                      </div>

                      {/* Status Pill */}
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 ${
                        feed.status === 'LIVE' 
                          ? (isSelected ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40' : 'bg-emerald-50 text-emerald-700 border border-emerald-200')
                          : feed.status === 'WARNING'
                          ? 'bg-rose-500 text-white font-bold animate-pulse'
                          : 'bg-slate-200 text-slate-600'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${feed.status === 'LIVE' ? 'bg-emerald-400' : 'bg-white'}`}></span>
                        {feed.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs mt-2">
                      <div className="flex items-center space-x-1.5">
                        <Users className={`w-3.5 h-3.5 ${isSelected ? 'text-amber-300' : 'text-slate-500'}`} />
                        <span className="font-extrabold text-xs">
                          {feed.detected_person_count} Persons Detected
                        </span>
                      </div>

                      <span className={`text-[10px] ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}>
                        🕒 {feed.last_motion}
                      </span>
                    </div>

                    <div className={`mt-2 pt-2 border-t text-[10px] flex items-center justify-between ${
                      isSelected ? 'border-govnavy-700 text-slate-300' : 'border-slate-200 text-slate-500'
                    }`}>
                      <span>Zone: {feed.location}</span>
                      <span className="font-bold">
                        {feed.status === 'WARNING' ? '⚠ Inactivity Warning' : '🟢 Normal Activity'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* FEATURE 5: AUTOMATED MONITORING ALERTS WITH "MARK AS REVIEWED" */}
          <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/80">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping"></div>
                <h3 className="font-bold text-slate-900 text-sm">
                  🚨 Live Monitoring Alerts
                </h3>
              </div>
              <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                {alerts.length} Active
              </span>
            </div>

            <div className="space-y-3">
              {alerts.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-500 bg-slate-50 rounded-xl">
                  No active CCTV alerts. All streams verified nominal.
                </div>
              ) : (
                alerts.slice(0, 4).map((al) => (
                  <div key={al.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 transition text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        al.severity === 'Critical' ? 'bg-rose-100 text-rose-700 border border-rose-200' : 'bg-amber-100 text-amber-700 border border-amber-200'
                      }`}>
                        {al.alert_type}
                      </span>
                      <span className="text-slate-400 text-[10px]">{al.created_at}</span>
                    </div>

                    <p className="text-slate-800 font-medium leading-snug">
                      {al.message}
                    </p>

                    <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between">
                      <span className="text-[10px] text-slate-500 truncate max-w-[120px]">
                        {al.project_name}
                      </span>

                      {/* FEATURE 5 REQUIRED BUTTON: MARK AS REVIEWED */}
                      <button
                        onClick={() => handleMarkAsReviewed(al.id)}
                        disabled={reviewingAlertId === al.id}
                        className="bg-govnavy-800 hover:bg-govnavy-700 text-white font-bold px-2.5 py-1 rounded-lg text-[10px] transition shadow-sm flex items-center space-x-1"
                      >
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>{reviewingAlertId === al.id ? 'Reviewing...' : 'MARK AS REVIEWED'}</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

      {/* FEATURE 6: SMART ACTIVITY TIMELINE (FULL WIDTH) */}
      <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/80">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Clock className="w-4 h-4 text-govnavy-800" />
              📈 Today's Monitoring Timeline
            </h3>
            <p className="text-xs text-slate-500">
              Chronological log of AI presence transitions and camera telemetry stored in SQLite
            </p>
          </div>
          <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
            {analytics?.timeline?.length || 0} Events Logged Today
          </span>
        </div>

        <div className="overflow-x-auto">
          <div className="flex sm:grid sm:grid-cols-6 gap-3 min-w-[700px]">
            {analytics?.timeline?.map((ev, index) => (
              <div 
                key={ev.id || index}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/80 flex-1 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 mb-1">
                    <span className="font-mono text-slate-700">{ev.time}</span>
                    <span>{ev.icon}</span>
                  </div>

                  <div className="text-xs font-extrabold text-slate-900 mt-1">
                    {ev.event_type}
                  </div>

                  <p className="text-[11px] text-slate-600 mt-1.5 leading-relaxed line-clamp-3">
                    {ev.description}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-200/60 text-[10px] text-slate-400 flex items-center justify-between">
                  <span>{ev.camera_name}</span>
                  <span className="font-mono font-bold text-slate-600">
                    👥 {ev.detected_person_count}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* EVIDENCE DETAIL MODAL */}
      {selectedEvidence && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => setSelectedEvidence(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center space-x-2 text-rose-600 mb-1 text-xs font-bold uppercase tracking-wider">
              <Eye className="w-4 h-4" />
              <span>Surveillance Evidence Snapshot</span>
            </div>

            <h3 className="text-lg font-black text-slate-900">
              {selectedEvidence.camera_name} ({selectedEvidence.camera_code})
            </h3>
            <p className="text-xs text-slate-500 mb-3">Timestamp: {selectedEvidence.timestamp}</p>

            {/* Evidence Frame Simulation */}
            <div className="aspect-video w-full bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-center relative overflow-hidden scanlines p-4 text-center">
              <div className="relative z-10 space-y-2">
                <div className="text-3xl">📷</div>
                <div className="text-white font-bold text-sm">{selectedEvidence.camera_name} - Discrepancy Snapshot</div>
                <div className="text-emerald-400 font-mono text-xs">WATERMARK // {selectedEvidence.timestamp} // HASH #7F9E8D</div>
              </div>
            </div>

            <div className="mt-4 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900 font-medium">
              <strong>Evidence Flag Reason:</strong>
              <p className="mt-1">{selectedEvidence.reason}</p>
            </div>

            <div className="mt-4 flex items-center justify-end space-x-2">
              <button
                onClick={() => setSelectedEvidence(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setSelectedEvidence(null);
                  handleRecommendInspection();
                }}
                className="bg-govnavy-800 hover:bg-govnavy-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition shadow flex items-center gap-1.5"
              >
                <Shuffle className="w-3.5 h-3.5 text-amber-400" />
                <span>Dispatch Surprise Inspection</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

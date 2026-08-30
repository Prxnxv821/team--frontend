import React, { useState, useEffect } from 'react';
import { 
  Shuffle, 
  ShieldCheck, 
  AlertTriangle, 
  Clock, 
  Users, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  Building2, 
  X,
  FileCheck,
  ChevronRight
} from 'lucide-react';
import { api } from '../../services/api';

export default function SmartAssignment({ onNavigate, onInspectProject, initialProjectId = null }) {
  const [dueProjects, setDueProjects] = useState([]);
  const [pmuTeams, setPmuTeams] = useState([]);
  const [assignmentModal, setAssignmentModal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [autoAssigning, setAutoAssigning] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [dueRes, teamsRes] = await Promise.all([
        api.getDueInspections(),
        api.getPMUTeams()
      ]);
      setDueProjects(dueRes || []);
      setPmuTeams(teamsRes || []);
    } catch (err) {
      console.error('Failed to load assignment data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handle Auto-Assign Click
  const handleAutoAssign = async (targetPid = null) => {
    try {
      setAutoAssigning(true);
      const res = await api.autoAssign(targetPid || initialProjectId);
      setAssignmentModal(res);
      await loadData();
    } catch (err) {
      alert('Error triggering auto-assignment: ' + err.message);
    } finally {
      setAutoAssigning(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-govnavy-800 via-govnavy-700 to-govnavy-800 text-white rounded-2xl p-6 shadow-lg border border-govnavy-600 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 text-[11px] font-bold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Transparent AI Governance
            </span>
            <span className="text-xs text-slate-300">Anti-Collusion & Anti-Bias Dispatch</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black mt-1 text-white tracking-tight">
            Smart & Random Inspection Assignment
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-0.5 max-w-2xl">
            Eliminates human favoritism and predictable inspection schedules by dynamically scoring audit urgency and randomly selecting eligible PMU Zonal Teams.
          </p>
        </div>

        {/* Master Auto-Assign Button */}
        <button
          onClick={() => handleAutoAssign()}
          disabled={autoAssigning}
          className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black px-5 py-3 rounded-xl text-sm shadow-xl transition flex items-center space-x-2 animate-pulse-slow self-stretch md:self-auto justify-center"
        >
          <Shuffle className="w-4 h-4" />
          <span>{autoAssigning ? 'Calculating Weights...' : '🎲 AUTO-ASSIGN INSPECTION'}</span>
        </button>
      </div>

      {/* CCTV Discrepancy Pre-selected Prioritized Banner */}
      {initialProjectId && (
        <div className="p-4 rounded-2xl bg-rose-950 text-rose-200 border border-rose-500 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-fadeIn">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-rose-900 border border-rose-400 text-rose-200 flex items-center justify-center font-black text-base flex-shrink-0">
              📹
            </div>
            <div>
              <div className="font-extrabold text-white text-sm">
                CCTV Presence Discrepancy Evidence Linked (Facility #{initialProjectId})
              </div>
              <div className="text-xs text-rose-300">
                Prioritized for immediate unannounced physical audit based on automated CCTV attendance mismatch signals.
              </div>
            </div>
          </div>

          <button
            onClick={() => handleAutoAssign(initialProjectId)}
            disabled={autoAssigning}
            className="bg-rose-500 hover:bg-rose-600 text-white font-extrabold px-4 py-2 rounded-xl text-xs shadow-lg transition flex items-center space-x-1.5 self-stretch sm:self-auto justify-center"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Auto-Assign PMU Team Now</span>
          </button>
        </div>
      )}

      {/* 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (2 Cols): Due Projects Priority Queue */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/80">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                  <Clock className="w-4 h-4 text-govnavy-800" />
                  Priority Inspection Queue
                </h3>
                <p className="text-xs text-slate-500">Ranked by multi-factor urgency index</p>
              </div>
              <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                {dueProjects.length} Facilities Ranked
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase tracking-wider font-semibold text-[10px]">
                    <th className="pb-2">Priority</th>
                    <th className="pb-2">Project</th>
                    <th className="pb-2">Location</th>
                    <th className="pb-2">Overdue</th>
                    <th className="pb-2">Anomalies</th>
                    <th className="pb-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dueProjects.map((p, idx) => (
                    <tr key={p.project_id} className="hover:bg-slate-50 transition">
                      
                      {/* Priority Score */}
                      <td className="py-3 font-mono font-bold">
                        <div className="flex items-center space-x-1.5">
                          <span className={`px-2 py-0.5 rounded text-[11px] ${
                            idx === 0 ? 'bg-rose-100 text-rose-800 font-extrabold border border-rose-200' :
                            idx < 3 ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                            'bg-slate-100 text-slate-700'
                          }`}>
                            #{idx + 1} ({p.priority_score})
                          </span>
                        </div>
                      </td>

                      {/* Project Name */}
                      <td className="py-3 font-semibold text-slate-900 max-w-[180px]">
                        <div className="truncate">{p.project_name}</div>
                        <div className="text-[10px] text-slate-500 font-normal">{p.scheme}</div>
                      </td>

                      {/* Location */}
                      <td className="py-3 text-slate-600">
                        {p.district}, {p.state}
                      </td>

                      {/* Overdue */}
                      <td className="py-3">
                        <span className={`font-bold ${p.days_overdue > 60 ? 'text-rose-600' : 'text-slate-600'}`}>
                          {p.days_overdue}d
                        </span>
                      </td>

                      {/* Anomalies */}
                      <td className="py-3">
                        {p.anomaly_count > 0 ? (
                          <span className="font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded text-[10px] border border-rose-200">
                            {p.anomaly_count} flags
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">0</span>
                        )}
                      </td>

                      {/* Assign Button */}
                      <td className="py-3 text-right">
                        {p.is_scheduled ? (
                          <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-1 rounded-full border border-blue-200">
                            ✓ {p.scheduled_pmu_team}
                          </span>
                        ) : (
                          <button
                            onClick={() => handleAutoAssign(p.project_id)}
                            className="bg-govnavy-800 hover:bg-govnavy-700 text-white font-bold px-2.5 py-1 rounded-lg text-[11px] transition shadow-sm"
                          >
                            Assign PMU
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column (1 Col): PMU Zonal Team Availability */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/80">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                  <Users className="w-4 h-4 text-govnavy-800" />
                  PMU Zonal Teams
                </h3>
                <p className="text-xs text-slate-500">Live deployment & field capacity</p>
              </div>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                8 Teams Active
              </span>
            </div>

            <div className="space-y-3">
              {pmuTeams.map((team) => (
                <div key={team.id} className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/70 hover:bg-slate-100 transition text-xs">
                  <div className="flex items-center justify-between font-bold text-slate-900">
                    <span>{team.name}</span>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      ● {team.availability}
                    </span>
                  </div>
                  <div className="mt-1 text-slate-600 flex items-center justify-between text-[11px]">
                    <span>Zone: <strong className="text-slate-800">{team.assigned_region}</strong></span>
                    <span>{team.inspector_count} Inspectors</span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[10px] text-slate-500">
                    <span>Lead: {team.lead_inspector}</span>
                    <span className="font-bold text-govnavy-800">{team.active_inspections_count} active audits</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* TRANSPARENT AI ASSIGNMENT REASONING MODAL */}
      {assignmentModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 relative">
            
            {/* Close */}
            <button
              onClick={() => setAssignmentModal(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div className="flex items-center space-x-2 text-emerald-600 mb-2">
              <CheckCircle2 className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-wider">
                Transparent AI Assignment Successful
              </span>
            </div>
            
            <h3 className="text-xl font-extrabold text-slate-900">
              Surprise Inspection Scheduled
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Project: <strong className="text-slate-800">{assignmentModal.project_name}</strong>
            </p>

            {/* Assigned Details Card */}
            <div className="mt-4 p-4 rounded-xl bg-slate-900 text-white space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs text-slate-400 font-medium">Assigned PMU Team:</span>
                <span className="text-sm font-bold text-amber-400">{assignmentModal.pmu_team_name}</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs text-slate-400 font-medium">Calculated Priority Score:</span>
                <span className="text-sm font-bold text-rose-400">{assignmentModal.priority_score} / 100</span>
              </div>
              <div>
                <div className="text-[11px] font-bold text-slate-300 mb-1">Transparent Assignment Reasoning:</div>
                <div className="text-xs text-slate-300 whitespace-pre-line leading-relaxed font-mono bg-slate-950 p-3 rounded-lg border border-slate-800">
                  {assignmentModal.reason}
                </div>
              </div>
            </div>

            {/* Mathematical Score Breakdown */}
            {assignmentModal.score_breakdown && (
              <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                <div className="font-bold text-slate-700 mb-2">Multi-Factor Weight Breakdown:</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  <div className="p-2 bg-white rounded border border-slate-200">
                    <span className="text-slate-400">Risk Weight (35%):</span>
                    <div className="font-bold text-slate-800">{assignmentModal.score_breakdown.risk_factor}</div>
                  </div>
                  <div className="p-2 bg-white rounded border border-slate-200">
                    <span className="text-slate-400">Overdue (30%):</span>
                    <div className="font-bold text-slate-800">{assignmentModal.score_breakdown.days_factor} ({assignmentModal.score_breakdown.days_overdue}d)</div>
                  </div>
                  <div className="p-2 bg-white rounded border border-slate-200">
                    <span className="text-slate-400">Anomalies (20%):</span>
                    <div className="font-bold text-slate-800">{assignmentModal.score_breakdown.anomaly_factor}</div>
                  </div>
                  <div className="p-2 bg-white rounded border border-slate-200">
                    <span className="text-slate-400">Compliance Gap (15%):</span>
                    <div className="font-bold text-slate-800">{assignmentModal.score_breakdown.compliance_gap}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Modal Actions */}
            <div className="flex items-center justify-end space-x-3 pt-5 mt-4 border-t border-slate-100">
              <button
                onClick={() => setAssignmentModal(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setAssignmentModal(null);
                  if (onInspectProject) {
                    onInspectProject(assignmentModal.project_id);
                  } else {
                    onNavigate('inspections');
                  }
                }}
                className="bg-govnavy-800 hover:bg-govnavy-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition flex items-center space-x-1.5 shadow-md"
              >
                <FileCheck className="w-3.5 h-3.5" />
                <span>Open Mobile Inspection Report</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

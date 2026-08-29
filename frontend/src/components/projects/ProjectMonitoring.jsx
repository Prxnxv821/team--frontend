import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  MapPin, 
  Building2, 
  ShieldAlert, 
  CheckCircle2, 
  Calendar, 
  ChevronRight, 
  X, 
  Phone, 
  User, 
  TrendingDown, 
  TrendingUp,
  AlertTriangle,
  Shuffle,
  Plus,
  Edit2,
  Trash2,
  Map as MapIcon,
  Table as TableIcon,
  Save
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { api } from '../../services/api';
import IndiaMap from '../common/IndiaMap';

export default function ProjectMonitoring({ onNavigate, onAutoAssignProject }) {
  const [projects, setProjects] = useState([]);
  const [filtersMeta, setFiltersMeta] = useState({ states: [], schemes: [], risk_categories: [] });
  const [selectedState, setSelectedState] = useState('All');
  const [selectedScheme, setSelectedScheme] = useState('All');
  const [selectedRisk, setSelectedRisk] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'map'

  // Detailed Modal
  const [selectedProjectDetail, setSelectedProjectDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  // New Project Modal State
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newProj, setNewProj] = useState({
    name: '',
    scheme: 'PM-AJAY',
    organization_type: 'SC Skill & Community Livelihood Center',
    state: 'Maharashtra',
    district: 'Pune',
    latitude: 18.5204,
    longitude: 73.8567,
    capacity: 50,
    current_beneficiaries: 45,
    contact_person: 'Director Sharma',
    contact_phone: '+91 98200 12345'
  });

  // Manual Attendance State in Drawer
  const [manualAttendance, setManualAttendance] = useState({
    actual_attendance: 40,
    expected_beneficiaries: 50
  });
  const [attendanceSaved, setAttendanceSaved] = useState(false);

  // Fetch filter metadata & projects
  useEffect(() => {
    async function loadMeta() {
      try {
        const meta = await api.getFiltersMeta();
        setFiltersMeta(meta);
      } catch (e) {
        console.error('Failed to load filter metadata:', e);
      }
    }
    loadMeta();
  }, []);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const res = await api.getProjects({
        state: selectedState,
        scheme: selectedScheme,
        risk_category: selectedRisk,
        search: searchQuery,
      });
      setProjects(res.projects || []);
    } catch (err) {
      console.error('Failed to load projects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, [selectedState, selectedScheme, selectedRisk, searchQuery]);

  const openProjectModal = async (projectId) => {
    try {
      const data = await api.getProjectDetail(projectId);
      setSelectedProjectDetail(data);
      setManualAttendance({
        actual_attendance: data.project.current_beneficiaries,
        expected_beneficiaries: data.project.capacity
      });
      setAttendanceSaved(false);
    } catch (e) {
      console.error('Failed to fetch project detail:', e);
    }
  };

  // Handle New Project Creation
  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      await api.createProject(newProj);
      setCreateModalOpen(false);
      await loadProjects();
    } catch (err) {
      alert('Error creating facility: ' + err.message);
    }
  };

  // Handle Manual Attendance Logging
  const handleSaveAttendance = async (pid) => {
    try {
      await api.logAttendance(pid, manualAttendance);
      setAttendanceSaved(true);
      setTimeout(() => setAttendanceSaved(false), 4000);
      const updated = await api.getProjectDetail(pid);
      setSelectedProjectDetail(updated);
      loadProjects();
    } catch (err) {
      alert('Error saving attendance: ' + err.message);
    }
  };

  // Handle Delete Project
  const handleDeleteProject = async (pid, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this facility record from database?')) {
      try {
        await api.deleteProject(pid);
        if (selectedProjectDetail?.project?.id === pid) {
          setSelectedProjectDetail(null);
        }
        await loadProjects();
      } catch (err) {
        alert('Error deleting project: ' + err.message);
      }
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Filter Bar */}
      <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/80 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <MapPin className="w-5 h-5 text-govnavy-800" />
              Project & Institution Monitoring
            </h2>
            <p className="text-xs text-slate-500">
              Surveillance of 75+ active NGOs, residential schools, and rehabilitation centers under DoSJE schemes.
            </p>
          </div>

          {/* Action Bar: Toggle Map/Table & Register Facility */}
          <div className="flex items-center space-x-2">
            <div className="bg-slate-100 p-1 rounded-xl flex items-center space-x-1 border border-slate-200 text-xs font-semibold">
              <button
                onClick={() => setViewMode('table')}
                className={`px-3 py-1 rounded-lg transition flex items-center space-x-1 ${
                  viewMode === 'table' ? 'bg-white text-govnavy-800 shadow-sm font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span>Table View</span>
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`px-3 py-1 rounded-lg transition flex items-center space-x-1 ${
                  viewMode === 'map' ? 'bg-white text-govnavy-800 shadow-sm font-bold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>GPS Map View</span>
              </button>
            </div>

            <button
              onClick={() => setCreateModalOpen(true)}
              className="bg-govnavy-800 hover:bg-govnavy-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs transition flex items-center space-x-1.5 shadow"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Register Facility</span>
            </button>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
          
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by name, district..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-govnavy-800"
            />
          </div>

          {/* State Filter */}
          <div>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-govnavy-800"
            >
              <option value="All">All States ({filtersMeta.states?.length || 15})</option>
              {filtersMeta.states?.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          {/* Scheme Filter */}
          <div>
            <select
              value={selectedScheme}
              onChange={(e) => setSelectedScheme(e.target.value)}
              className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-govnavy-800"
            >
              <option value="All">All Schemes (8 Schemes)</option>
              {filtersMeta.schemes?.map((sc) => (
                <option key={sc} value={sc}>{sc}</option>
              ))}
            </select>
          </div>

          {/* Risk Filter */}
          <div>
            <select
              value={selectedRisk}
              onChange={(e) => setSelectedRisk(e.target.value)}
              className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-govnavy-800"
            >
              <option value="All">All Risk Categories</option>
              <option value="High">High Risk / Flagged 🔴</option>
              <option value="Medium">Medium Risk 🟡</option>
              <option value="Low">Low Risk / Compliant 🟢</option>
            </select>
          </div>

        </div>
      </div>

      {/* VIEW 1: INTERACTIVE LEAFLET GPS MAP */}
      {viewMode === 'map' && (
        <div className="bg-white rounded-2xl p-4 shadow-card border border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-800 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-emerald-600" />
              Live Geographical Telemetry (OpenStreetMap)
            </span>
            <div className="flex items-center space-x-3 text-[11px]">
              <span className="flex items-center gap-1 font-semibold text-rose-600">🔴 High Risk</span>
              <span className="flex items-center gap-1 font-semibold text-amber-600">🟡 Flagged</span>
              <span className="flex items-center gap-1 font-semibold text-emerald-600">🟢 Compliant</span>
            </div>
          </div>
          <IndiaMap projects={projects} onSelectProject={openProjectModal} />
        </div>
      )}

      {/* VIEW 2: PROJECTS TABLE */}
      {viewMode === 'table' && (
        <div className="bg-white rounded-2xl shadow-card border border-slate-200/80 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold text-[10px]">
                  <th className="py-3 px-4">Project / Institution</th>
                  <th className="py-3 px-3">Scheme & Type</th>
                  <th className="py-3 px-3">State & District</th>
                  <th className="py-3 px-3">Compliance</th>
                  <th className="py-3 px-3">Risk Level</th>
                  <th className="py-3 px-3">Audit Gap</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projects.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-slate-500">
                      No matching projects found. Try resetting filters.
                    </td>
                  </tr>
                ) : (
                  projects.map((p) => (
                    <tr 
                      key={p.id} 
                      className={`hover:bg-blue-50/40 transition cursor-pointer ${
                        p.risk_category === 'High' ? 'bg-rose-50/20' : ''
                      }`}
                      onClick={() => openProjectModal(p.id)}
                    >
                      {/* Name */}
                      <td className="py-3.5 px-4 font-bold text-slate-900 max-w-[220px]">
                        <div className="truncate text-xs">{p.name}</div>
                        <div className="text-[10px] text-slate-400 font-normal font-mono">
                          GPS: {p.latitude.toFixed(3)}, {p.longitude.toFixed(3)}
                        </div>
                      </td>

                      {/* Scheme */}
                      <td className="py-3 px-3">
                        <span className="font-bold text-[11px] text-govnavy-800 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                          {p.scheme}
                        </span>
                        <div className="text-[10px] text-slate-500 truncate max-w-[150px] mt-0.5">
                          {p.organization_type}
                        </div>
                      </td>

                      {/* Location */}
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-800">{p.district}</div>
                        <div className="text-[10px] text-slate-500">{p.state}</div>
                      </td>

                      {/* Compliance */}
                      <td className="py-3 px-3">
                        <div className="flex items-center space-x-2">
                          <span className={`font-bold text-xs ${
                            p.compliance_score >= 80 ? 'text-emerald-600' :
                            p.compliance_score >= 60 ? 'text-amber-600' : 'text-rose-600'
                          }`}>
                            {p.compliance_score}%
                          </span>
                        </div>
                        <div className="w-16 h-1.5 bg-slate-200 rounded-full mt-1 overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              p.compliance_score >= 80 ? 'bg-emerald-500' :
                              p.compliance_score >= 60 ? 'bg-amber-500' : 'bg-rose-500'
                            }`}
                            style={{ width: `${p.compliance_score}%` }}
                          />
                        </div>
                      </td>

                      {/* Risk Level */}
                      <td className="py-3 px-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          p.risk_category === 'High' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                          p.risk_category === 'Medium' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                          'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}>
                          {p.risk_category === 'High' && '🔴 High Risk'}
                          {p.risk_category === 'Medium' && '🟡 Medium'}
                          {p.risk_category === 'Low' && '🟢 Compliant'}
                        </span>
                      </td>

                      {/* Audit Gap */}
                      <td className="py-3 px-3">
                        <div className={`font-semibold text-xs ${
                          p.days_since_inspection > 60 ? 'text-rose-600' : 'text-slate-600'
                        }`}>
                          {p.days_since_inspection} days
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {p.open_anomaly_count > 0 ? `🚨 ${p.open_anomaly_count} Anomalies` : 'No open flags'}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openProjectModal(p.id);
                            }}
                            className="bg-govnavy-800 hover:bg-govnavy-700 text-white font-semibold px-2.5 py-1 rounded-lg text-[11px] transition inline-flex items-center space-x-1 shadow-sm"
                          >
                            <span>Audit Log</span>
                            <ChevronRight className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => handleDeleteProject(p.id, e)}
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                            title="Delete Facility"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REGISTER NEW FACILITY MODAL */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Building2 className="w-5 h-5 text-govnavy-800" />
                Register New Project / NGO Facility
              </h3>
              <button onClick={() => setCreateModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Facility / Project Name</label>
                <input
                  type="text"
                  required
                  value={newProj.name}
                  onChange={(e) => setNewProj({ ...newProj, name: e.target.value })}
                  placeholder="e.g., Samarpan IRCA De-Addiction Center"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-govnavy-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">DoSJE Scheme</label>
                  <select
                    value={newProj.scheme}
                    onChange={(e) => setNewProj({ ...newProj, scheme: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-medium"
                  >
                    <option value="PM-AJAY">PM-AJAY</option>
                    <option value="SMILE">SMILE</option>
                    <option value="DDRS">DDRS</option>
                    <option value="NAPDDR">NAPDDR</option>
                    <option value="Senior Citizen Homes">Senior Citizen Homes</option>
                    <option value="SHREYAS">SHREYAS</option>
                    <option value="SRESHTA">SRESHTA</option>
                    <option value="PM-DAKSH">PM-DAKSH</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Organization Type</label>
                  <input
                    type="text"
                    required
                    value={newProj.organization_type}
                    onChange={(e) => setNewProj({ ...newProj, organization_type: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">State</label>
                  <input
                    type="text"
                    required
                    value={newProj.state}
                    onChange={(e) => setNewProj({ ...newProj, state: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">District</label>
                  <input
                    type="text"
                    required
                    value={newProj.district}
                    onChange={(e) => setNewProj({ ...newProj, district: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">GPS Latitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={newProj.latitude}
                    onChange={(e) => setNewProj({ ...newProj, latitude: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">GPS Longitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={newProj.longitude}
                    onChange={(e) => setNewProj({ ...newProj, longitude: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Registered Capacity</label>
                  <input
                    type="number"
                    required
                    value={newProj.capacity}
                    onChange={(e) => setNewProj({ ...newProj, capacity: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Current Beneficiaries</label>
                  <input
                    type="number"
                    required
                    value={newProj.current_beneficiaries}
                    onChange={(e) => setNewProj({ ...newProj, current_beneficiaries: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-bold"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-govnavy-800 hover:bg-govnavy-700 text-white font-bold px-5 py-2 rounded-xl shadow"
                >
                  Save Facility to Database
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DETAILED PROJECT MODAL / DRAWER */}
      {selectedProjectDetail && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
            
            {/* Close Button */}
            <button
              onClick={() => setSelectedProjectDetail(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Modal Header */}
            <div className="border-b border-slate-100 pb-4">
              <div className="flex items-center space-x-2">
                <span className="px-2 py-0.5 rounded bg-slate-100 font-bold text-xs text-govnavy-800 border border-slate-200">
                  {selectedProjectDetail.project.scheme}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                  selectedProjectDetail.project.risk_category === 'High' ? 'bg-rose-100 text-rose-700' :
                  selectedProjectDetail.project.risk_category === 'Medium' ? 'bg-amber-100 text-amber-700' :
                  'bg-emerald-100 text-emerald-700'
                }`}>
                  {selectedProjectDetail.project.risk_category} Risk
                </span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mt-1">
                {selectedProjectDetail.project.name}
              </h3>
              <p className="text-xs text-slate-500">
                {selectedProjectDetail.project.district}, {selectedProjectDetail.project.state} • {selectedProjectDetail.project.organization_type}
              </p>
            </div>

            {/* Meta Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="text-[10px] uppercase font-bold text-slate-400">Compliance Score</div>
                <div className="text-lg font-black text-govnavy-800">{selectedProjectDetail.project.compliance_score}%</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="text-[10px] uppercase font-bold text-slate-400">Days Uninspected</div>
                <div className="text-lg font-black text-rose-600">{selectedProjectDetail.project.days_since_inspection} days</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="text-[10px] uppercase font-bold text-slate-400">Beneficiaries</div>
                <div className="text-lg font-black text-slate-800">{selectedProjectDetail.project.current_beneficiaries} / {selectedProjectDetail.project.capacity}</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="text-[10px] uppercase font-bold text-slate-400">Contact</div>
                <div className="text-xs font-semibold text-slate-800 truncate">{selectedProjectDetail.project.contact_phone}</div>
              </div>
            </div>

            {/* 30-Day Attendance Trend Chart */}
            <div className="my-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs font-bold text-slate-700 mb-2 flex items-center justify-between">
                <span>30-Day Beneficiary Attendance Telemetry</span>
                <span className="text-[10px] text-slate-400 font-normal">Daily biometric log</span>
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={selectedProjectDetail.attendance_history}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} domain={[0, selectedProjectDetail.project.capacity + 10]} />
                    <Tooltip />
                    <Line type="monotone" dataKey="actual" name="Actual Attendance" stroke="#1e3a5f" strokeWidth={2} dot={{ r: 2 }} />
                    <Line type="step" dataKey="expected" name="Capacity" stroke="#94a3b8" strokeDasharray="4 4" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* MANUAL ATTENDANCE LOGGING SECTION */}
            <div className="p-4 bg-slate-900 text-white rounded-xl my-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Save className="w-4 h-4 text-emerald-400" />
                  Live Attendance Entry & AI Re-scoring
                </span>
                {attendanceSaved && (
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-600">
                    ✓ Logged & Re-Evaluated by AI
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 text-[10px]">Today's Actual Headcount:</span>
                  <input
                    type="number"
                    value={manualAttendance.actual_attendance}
                    onChange={(e) => setManualAttendance({ ...manualAttendance, actual_attendance: parseInt(e.target.value) || 0 })}
                    className="w-full mt-1 px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white font-bold"
                  />
                </div>
                <div>
                  <span className="text-slate-400 text-[10px]">Expected Capacity:</span>
                  <input
                    type="number"
                    value={manualAttendance.expected_beneficiaries}
                    onChange={(e) => setManualAttendance({ ...manualAttendance, expected_beneficiaries: parseInt(e.target.value) || 0 })}
                    className="w-full mt-1 px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white font-bold"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => handleSaveAttendance(selectedProjectDetail.project.id)}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-1.5 px-3 rounded-lg text-xs transition"
                  >
                    Log Daily Attendance
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
              <button
                onClick={() => setSelectedProjectDetail(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
              >
                Close
              </button>
              <button
                onClick={() => {
                  const pid = selectedProjectDetail.project.id;
                  setSelectedProjectDetail(null);
                  if (onAutoAssignProject) onAutoAssignProject(pid);
                  else onNavigate('assignments');
                }}
                className="bg-govnavy-800 hover:bg-govnavy-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition flex items-center space-x-1.5 shadow-md"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Auto-Assign Surprise Audit</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

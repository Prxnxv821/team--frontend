import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  MapPin, 
  Video, 
  ClipboardCheck, 
  Menu,
  BrainCircuit,
  Activity,
  Users
} from 'lucide-react';
import Header from './components/layout/Header';
import Sidebar from './components/layout/Sidebar';
import DemoLogin from './components/auth/DemoLogin';
import OverviewDashboard from './components/overview/OverviewDashboard';
import ProjectMonitoring from './components/projects/ProjectMonitoring';
import SmartAssignment from './components/assignments/SmartAssignment';
import AIAnomalyAnalytics from './components/ai_analytics/AIAnomalyAnalytics';
import LiveMonitoring from './components/monitoring/LiveMonitoring';
import BiometricDeDuplication from './components/biometrics/BiometricDeDuplication';
import VCVerification from './components/vc_verification/VCVerification';
import MobileInspectionReport from './components/inspections/MobileInspectionReport';
import GovernanceAnalytics from './components/analytics/GovernanceAnalytics';
import BlockchainLedger from './components/blockchain/BlockchainLedger';
import DemoScenarioModal from './components/demo/DemoScenarioModal';
import AIGovernanceCopilot from './components/common/AIGovernanceCopilot';
import ShowCauseNoticeModal from './components/common/ShowCauseNoticeModal';
import CitizenGrievancePortal from './components/citizen/CitizenGrievancePortal';
import ForensicAuditLedger from './components/security/ForensicAuditLedger';
import { api } from './services/api';


export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('dosje_user_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [currentTab, setCurrentTab] = useState('overview');
  const [activeAlerts, setActiveAlerts] = useState([]);
  const [anomalyCount, setAnomalyCount] = useState(14);
  const [dueInspectionCount, setDueInspectionCount] = useState(6);
  const [preselectedProjectId, setPreselectedProjectId] = useState(null);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [showCauseNoticeId, setShowCauseNoticeId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Load telemetry metadata on mount and on refresh
  const loadGlobalMetrics = async () => {
    try {
      const [alertsRes, anomRes, dueRes] = await Promise.all([
        api.getAlerts(10, false).catch(() => []),
        api.getAnomalies().catch(() => ({ count: 14 })),
        api.getDueInspections().catch(() => [])
      ]);
      setActiveAlerts(alertsRes || []);
      setAnomalyCount(anomRes?.count || 14);
      setDueInspectionCount(dueRes?.length || 6);
    } catch (e) {
      console.error('Error refreshing global telemetry:', e);
    }
  };

  useEffect(() => {
    if (user) {
      loadGlobalMetrics();
    }
  }, [user, refreshKey]);

  // Handle Login
  const handleLoginSuccess = (authenticatedUser) => {
    setUser(authenticatedUser);
    try {
      localStorage.setItem('dosje_user_session', JSON.stringify(authenticatedUser));
    } catch (e) {
      console.warn('Could not persist session to localStorage', e);
    }
    if (authenticatedUser.role === 'PMU Team') {
      setCurrentTab('inspections');
    } else {
      setCurrentTab('overview');
    }
    loadGlobalMetrics();
  };

  // Handle Logout
  const handleLogout = () => {
    setUser(null);
    try {
      localStorage.removeItem('dosje_user_session');
    } catch (e) {}
    setCurrentTab('overview');
    setMobileNavOpen(false);
  };

  // Switch role directly from header dropdown
  const handleSwitchRole = (newRoleData) => {
    const updatedUser = {
      email: newRoleData.email,
      name: newRoleData.name,
      role: newRoleData.role,
      region: newRoleData.region,
      isDemoRoleSession: newRoleData.isDemoRoleSession ?? true
    };
    setUser(updatedUser);
    try {
      localStorage.setItem('dosje_user_session', JSON.stringify(updatedUser));
    } catch (e) {}
    if (newRoleData.role === 'PMU Team') {
      setCurrentTab('inspections');
    }
  };

  // Seamless handoff to inspection report
  const handleInspectProject = (projectId) => {
    setPreselectedProjectId(projectId);
    setCurrentTab('inspections');
    setMobileNavOpen(false);
  };

  // Seamless handoff to auto-assignment
  const handleAutoAssignProject = (projectId) => {
    setPreselectedProjectId(projectId);
    setCurrentTab('assignments');
    setMobileNavOpen(false);
  };

  // Switch tab and close mobile drawer
  const handleTabChange = (tabId) => {
    setCurrentTab(tabId);
    setMobileNavOpen(false);
  };

  // Render Login screen if not authenticated
  if (!user) {
    return (
      <DemoLogin 
        onLoginSuccess={handleLoginSuccess}
        onQuickDemo={() => setDemoModalOpen(true)}
      />
    );
  }

  return (
    <div className="min-h-[100dvh] bg-slate-50 flex flex-col antialiased">
      
      {/* Header */}
      <Header 
        user={user}
        onLogout={handleLogout}
        onSwitchRole={handleSwitchRole}
        onOpenDemo={() => setDemoModalOpen(true)}
        onRefresh={() => setRefreshKey(prev => prev + 1)}
        activeAlerts={activeAlerts}
        mobileNavOpen={mobileNavOpen}
        onToggleMobileNav={() => setMobileNavOpen(!mobileNavOpen)}
      />

      {/* Main Workspace Layout */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Sidebar Navigation (Desktop Persistent & Mobile Drawer Overlay) */}
        <Sidebar 
          currentTab={currentTab}
          setTab={handleTabChange}
          user={user}
          onLogout={handleLogout}
          anomalyCount={anomalyCount}
          dueInspectionCount={dueInspectionCount}
          isOpen={mobileNavOpen}
          onClose={() => setMobileNavOpen(false)}
        />

        {/* Dynamic Module Content Viewport */}
        <main className="flex-1 p-3 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full pb-24 md:pb-8">
          {currentTab === 'overview' && (
            <OverviewDashboard 
              user={user}
              onNavigate={handleTabChange}
              onSelectProject={handleInspectProject}
              onOpenAutoAssign={() => handleTabChange('assignments')}
              onOpenDemo={() => setDemoModalOpen(true)}
            />
          )}

          {currentTab === 'projects' && (
            <ProjectMonitoring 
              onNavigate={handleTabChange}
              onAutoAssignProject={handleAutoAssignProject}
            />
          )}

          {currentTab === 'assignments' && (
            <SmartAssignment 
              onNavigate={handleTabChange}
              onInspectProject={handleInspectProject}
              initialProjectId={preselectedProjectId}
            />
          )}

          {currentTab === 'ai_analytics' && (
            <AIAnomalyAnalytics 
              onNavigate={handleTabChange}
              onAutoAssignProject={handleAutoAssignProject}
            />
          )}

          {currentTab === 'monitoring' && (
            <LiveMonitoring 
              onNavigate={handleTabChange}
              onAutoAssignProject={handleAutoAssignProject}
              onInspectProject={handleInspectProject}
            />
          )}

          {currentTab === 'biometrics' && (
            <BiometricDeDuplication 
              onNavigate={handleTabChange}
              onAutoAssignProject={handleAutoAssignProject}
            />
          )}

          {currentTab === 'citizen' && (
            <CitizenGrievancePortal 
              onNavigate={handleTabChange}
            />
          )}

          {currentTab === 'vc_verification' && (
            <VCVerification 
              onNavigate={handleTabChange}
            />
          )}

          {currentTab === 'inspections' && (
            <MobileInspectionReport 
              user={user}
              onNavigate={handleTabChange}
              preselectedProjectId={preselectedProjectId}
            />
          )}

          {currentTab === 'security' && (
            <ForensicAuditLedger 
              user={user}
            />
          )}

          {currentTab === 'blockchain' && (
            <BlockchainLedger onNavigate={handleTabChange} />
          )}

          {currentTab === 'analytics' && (
            <GovernanceAnalytics onNavigate={handleTabChange} />
          )}

        </main>
      </div>

      {/* MOBILE BOTTOM NAVIGATION BAR (Quick 1-Tap Access on Phone screens) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800 px-2 py-1.5 pb-[calc(env(safe-area-inset-bottom,0px)+0.375rem)] flex items-center justify-around text-[10px] font-medium shadow-2xl select-none">
        <button
          onClick={() => handleTabChange('overview')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition ${
            currentTab === 'overview' ? 'text-amber-400 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <LayoutDashboard className="w-5 h-5 mb-0.5" />
          <span>Overview</span>
        </button>

        <button
          onClick={() => handleTabChange('projects')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition ${
            currentTab === 'projects' ? 'text-amber-400 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <MapPin className="w-5 h-5 mb-0.5" />
          <span>Projects</span>
        </button>

        <button
          onClick={() => handleTabChange('monitoring')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition ${
            currentTab === 'monitoring' ? 'text-amber-400 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Video className="w-5 h-5 mb-0.5" />
          <span>CCTV</span>
        </button>

        <button
          onClick={() => handleTabChange('inspections')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition ${
            currentTab === 'inspections' ? 'text-amber-400 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <ClipboardCheck className="w-5 h-5 mb-0.5" />
          <span>Audit</span>
        </button>

        <button
          onClick={() => setMobileNavOpen(true)}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition ${
            mobileNavOpen ? 'text-amber-400 font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Menu className="w-5 h-5 mb-0.5" />
          <span>Modules</span>
        </button>
      </nav>

      {/* 2-Minute Demo Scenario Modal */}
      <DemoScenarioModal 
        isOpen={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        onRefreshData={() => setRefreshKey(prev => prev + 1)}
        onNavigate={(tab) => {
          setDemoModalOpen(false);
          handleTabChange(tab);
        }}
      />

      {/* Official Statutory Show-Cause Notice Legal Modal */}
      <ShowCauseNoticeModal 
        isOpen={!!showCauseNoticeId}
        onClose={() => setShowCauseNoticeId(null)}
        projectId={showCauseNoticeId || 1}
      />

      {/* Floating AI Governance Copilot Chatbot */}
      {user && (
        <AIGovernanceCopilot 
          user={user}
          currentTab={currentTab}
          onNavigate={handleTabChange}
          onOpenNotice={(pid) => setShowCauseNoticeId(pid || 1)}
        />
      )}

    </div>
  );
}

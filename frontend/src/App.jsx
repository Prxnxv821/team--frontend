import React, { useState, useEffect } from 'react';
import Header from './components/layout/Header';
import Sidebar from './components/layout/Sidebar';
import DemoLogin from './components/auth/DemoLogin';
import { useTheme } from './context/ThemeContext';
import { api } from './services/api';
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


export default function App() {
  const { theme } = useTheme();
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('dosje_user_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [currentTab, setCurrentTab] = useState('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [activeAlerts, setActiveAlerts] = useState([]);
  const [anomalyCount, setAnomalyCount] = useState(14);
  const [dueInspectionCount, setDueInspectionCount] = useState(6);
  const [preselectedProjectId, setPreselectedProjectId] = useState(null);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [showCauseNoticeId, setShowCauseNoticeId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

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

  // Handle tab navigation (close mobile sidebar on nav)
  const handleTabChange = (tab) => {
    setCurrentTab(tab);
    setMobileSidebarOpen(false);
  };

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
    setMobileSidebarOpen(false);
    loadGlobalMetrics();
  };

  // Handle Logout
  const handleLogout = () => {
    setUser(null);
    try {
      localStorage.removeItem('dosje_user_session');
    } catch (e) {}
    setCurrentTab('overview');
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
  };

  // Seamless handoff to auto-assignment
  const handleAutoAssignProject = (projectId) => {
    setPreselectedProjectId(projectId);
    setCurrentTab('assignments');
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
    <div className={`min-h-screen flex flex-col antialiased ${theme === 'dark' ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
      
      {/* Header */}
      <Header 
        user={user}
        onLogout={handleLogout}
        onSwitchRole={handleSwitchRole}
        onOpenDemo={() => setDemoModalOpen(true)}
        onRefresh={() => setRefreshKey(prev => prev + 1)}
        activeAlerts={activeAlerts}
        onToggleMobileSidebar={() => setMobileSidebarOpen(prev => !prev)}
        mobileSidebarOpen={mobileSidebarOpen}
      />

      {/* Main Workspace Layout */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Mobile Sidebar Overlay Backdrop */}
        {mobileSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
            onClick={() => setMobileSidebarOpen(false)}
          />
        )}

        {/* Sidebar Navigation */}
        <Sidebar 
          currentTab={currentTab}
          setTab={handleTabChange}
          user={user}
          onLogout={handleLogout}
          anomalyCount={anomalyCount}
          dueInspectionCount={dueInspectionCount}
          mobileSidebarOpen={mobileSidebarOpen}
          onCloseMobileSidebar={() => setMobileSidebarOpen(false)}
        />

        {/* Dynamic Module Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full min-w-0">
          {currentTab === 'overview' && (
            <OverviewDashboard 
              user={user}
              onNavigate={setCurrentTab}
              onSelectProject={handleInspectProject}
              onOpenAutoAssign={() => setCurrentTab('assignments')}
              onOpenDemo={() => setDemoModalOpen(true)}
            />
          )}

          {currentTab === 'projects' && (
            <ProjectMonitoring 
              onNavigate={setCurrentTab}
              onAutoAssignProject={handleAutoAssignProject}
            />
          )}

          {currentTab === 'assignments' && (
            <SmartAssignment 
              onNavigate={setCurrentTab}
              onInspectProject={handleInspectProject}
              initialProjectId={preselectedProjectId}
            />
          )}

          {currentTab === 'ai_analytics' && (
            <AIAnomalyAnalytics 
              onNavigate={setCurrentTab}
              onAutoAssignProject={handleAutoAssignProject}
            />
          )}

          {currentTab === 'monitoring' && (
            <LiveMonitoring 
              onNavigate={setCurrentTab}
              onAutoAssignProject={handleAutoAssignProject}
              onInspectProject={handleInspectProject}
            />
          )}

          {currentTab === 'biometrics' && (
            <BiometricDeDuplication 
              onNavigate={setCurrentTab}
              onAutoAssignProject={handleAutoAssignProject}
            />
          )}

          {currentTab === 'citizen' && (
            <CitizenGrievancePortal 
              onNavigate={setCurrentTab}
            />
          )}

          {currentTab === 'vc_verification' && (
            <VCVerification 
              onNavigate={setCurrentTab}
            />
          )}

          {currentTab === 'inspections' && (
            <MobileInspectionReport 
              user={user}
              onNavigate={setCurrentTab}
              preselectedProjectId={preselectedProjectId}
            />
          )}

          {currentTab === 'security' && (
            <ForensicAuditLedger 
              user={user}
            />
          )}

          {currentTab === 'blockchain' && (
            <BlockchainLedger onNavigate={setCurrentTab} />
          )}

          {currentTab === 'analytics' && (
            <GovernanceAnalytics onNavigate={setCurrentTab} />
          )}

        </main>
      </div>

      {/* 2-Minute Demo Scenario Modal */}
      <DemoScenarioModal 
        isOpen={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        onRefreshData={() => setRefreshKey(prev => prev + 1)}
        onNavigate={(tab) => {
          setDemoModalOpen(false);
          setCurrentTab(tab);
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
          onNavigate={setCurrentTab}
          onOpenNotice={(pid) => setShowCauseNoticeId(pid || 1)}
        />
      )}

    </div>
  );
}

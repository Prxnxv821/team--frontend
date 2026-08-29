import React, { useState, useEffect } from 'react';
import Header from './components/layout/Header';
import Sidebar from './components/layout/Sidebar';
import DemoLogin from './components/auth/DemoLogin';
import OverviewDashboard from './components/overview/OverviewDashboard';
import ProjectMonitoring from './components/projects/ProjectMonitoring';
import SmartAssignment from './components/assignments/SmartAssignment';
import AIAnomalyAnalytics from './components/ai_analytics/AIAnomalyAnalytics';
import LiveMonitoring from './components/monitoring/LiveMonitoring';
import VCVerification from './components/vc_verification/VCVerification';
import MobileInspectionReport from './components/inspections/MobileInspectionReport';
import GovernanceAnalytics from './components/analytics/GovernanceAnalytics';
import BlockchainLedger from './components/blockchain/BlockchainLedger';
import DemoScenarioModal from './components/demo/DemoScenarioModal';
import { api } from './services/api';


export default function App() {
  const [user, setUser] = useState(null);
  const [currentTab, setCurrentTab] = useState('overview');
  const [activeAlerts, setActiveAlerts] = useState([]);
  const [anomalyCount, setAnomalyCount] = useState(14);
  const [dueInspectionCount, setDueInspectionCount] = useState(6);
  const [preselectedProjectId, setPreselectedProjectId] = useState(null);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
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

  // Handle Login
  const handleLoginSuccess = (authenticatedUser) => {
    setUser(authenticatedUser);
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
    setCurrentTab('overview');
  };

  // Switch role directly from header dropdown
  const handleSwitchRole = (newRoleData) => {
    setUser({
      email: newRoleData.email,
      name: newRoleData.name,
      role: newRoleData.role,
      region: newRoleData.region
    });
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
    <div className="min-h-screen bg-slate-50 flex flex-col antialiased">
      
      {/* Header */}
      <Header 
        user={user}
        onLogout={handleLogout}
        onSwitchRole={handleSwitchRole}
        onOpenDemo={() => setDemoModalOpen(true)}
        onRefresh={() => setRefreshKey(prev => prev + 1)}
        activeAlerts={activeAlerts}
      />

      {/* Main Workspace Layout */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Sidebar Navigation */}
        <Sidebar 
          currentTab={currentTab}
          setTab={setCurrentTab}
          user={user}
          anomalyCount={anomalyCount}
          dueInspectionCount={dueInspectionCount}
        />

        {/* Dynamic Module Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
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

    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  ShieldCheck, 
  PlayCircle, 
  RefreshCw, 
  LogOut, 
  User as UserIcon, 
  ChevronDown,
  AlertTriangle,
  CheckCircle2,
  Building2,
  Sparkles,
  Menu,
  X,
  Sun,
  Moon
} from 'lucide-react';
import { api } from '../../services/api';
import { useTheme } from '../../context/ThemeContext';

export default function Header({ 
  user, 
  onLogout, 
  onSwitchRole, 
  onOpenDemo, 
  onRefresh, 
  activeAlerts = [],
  onToggleMobileSidebar,
  mobileSidebarOpen 
}) {
  const { theme, toggleTheme } = useTheme();

  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showAlertsMenu, setShowAlertsMenu] = useState(false);

  const demoRoles = [
    { name: "Dr. Rajesh Verma", role: "DoSJE Official", region: "National", email: "official@dosje.gov.in", isDemoRoleSession: true },
    { name: "Vikram Rathore", role: "PMU Team", region: "West Zone", email: "pmu@dosje.gov.in", isDemoRoleSession: true },
    { name: "Smt. Priya Sharma", role: "State Authority", region: "Maharashtra", email: "state@dosje.gov.in", isDemoRoleSession: true }
  ];

  return (
    <header className="bg-govnavy-800 text-white shadow-md sticky top-0 z-40 border-b border-govnavy-900 select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand & Emblem */}
          <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white flex items-center justify-center shadow-inner border border-slate-200 flex-shrink-0">
              <span className="text-lg sm:text-xl font-bold text-govnavy-800">🏛️</span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center space-x-1.5 sm:space-x-2">
                <h1 className="text-sm sm:text-lg font-bold tracking-tight text-white flex items-center gap-1 sm:gap-1.5">
                  <span className="truncate">DoSJE Smart Monitor</span>
                  <span className="text-[8px] sm:text-[10px] uppercase font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-1.5 sm:px-2 py-0.5 rounded hidden sm:inline-flex">
                    NATIONAL PORTAL
                  </span>
                </h1>
              </div>
              <p className="text-[11px] text-slate-300 font-medium hidden md:block">
                Ministry of Social Justice & Empowerment • Government of India
              </p>
            </div>
          </div>

          {/* Center & Action Bar */}
          <div className="flex items-center space-x-1.5 sm:space-x-3">
            
            {/* Mobile Hamburger Menu */}
            <button
              onClick={onToggleMobileSidebar}
              className="lg:hidden p-2 text-slate-300 hover:text-white hover:bg-govnavy-700 rounded-xl transition border border-transparent hover:border-govnavy-600"
              title="Toggle navigation menu"
            >
              {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* DEMO ROLE SESSION BADGE */}
            <div className="hidden lg:flex items-center space-x-1.5 bg-amber-400/10 border border-amber-400/30 px-2.5 py-1 rounded-full text-[10px] font-bold text-amber-300">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>DEMO ROLE SESSION</span>
            </div>

            {/* Run Demo Scenario Button */}
            <button
              onClick={onOpenDemo}
              className="flex items-center space-x-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold px-3 py-1.5 rounded-xl shadow-md transition-all text-xs animate-pulse-slow"
              title="Run interactive 2-minute governance demonstration"
            >
              <PlayCircle className="w-4 h-4 text-slate-950 fill-amber-300" />
              <span className="hidden sm:inline">🎬 RUN DEMO SCENARIO</span>
              <span className="sm:hidden">DEMO</span>
            </button>

            {/* Refresh Button */}
            <button
              onClick={onRefresh}
              className="p-2 text-slate-300 hover:text-white hover:bg-govnavy-700 rounded-xl transition border border-transparent hover:border-govnavy-600"
              title="Refresh Telemetry"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 text-slate-300 hover:text-white hover:bg-govnavy-700 rounded-xl transition border border-transparent hover:border-govnavy-600"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Live Alerts Bell */}
            <div className="relative">
              <button
                onClick={() => setShowAlertsMenu(!showAlertsMenu)}
                className="p-2 text-slate-300 hover:text-white hover:bg-govnavy-700 rounded-xl transition relative border border-transparent hover:border-govnavy-600"
                title="Live Governance Alerts"
              >
                <Bell className="w-4 h-4" />
                {activeAlerts.length > 0 && (
                  <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow">
                    {activeAlerts.length}
                  </span>
                )}
              </button>

              {/* Alerts Dropdown Drawer */}
              {showAlertsMenu && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl py-2 z-50 text-slate-800 border border-slate-200">
                  <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
                    <span className="font-bold text-xs sm:text-sm text-govnavy-800 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                      Active Governance Alerts ({activeAlerts.length})
                    </span>
                    <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                      Real-Time Feed
                    </span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {activeAlerts.length === 0 ? (
                      <div className="p-5 text-center text-xs text-slate-500">
                        <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto mb-1.5" />
                        All centers operating within normal compliance thresholds.
                      </div>
                    ) : (
                      activeAlerts.map((alert) => (
                        <div key={alert.id} className="p-3 hover:bg-slate-50 transition text-xs">
                          <div className="flex items-center justify-between font-semibold">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              alert.severity === 'Critical' 
                                ? 'bg-rose-100 text-rose-700 border border-rose-200' 
                                : 'bg-amber-100 text-amber-700 border border-amber-200'
                            }`}>
                              {alert.alert_type}
                            </span>
                            <span className="text-slate-400 text-[10px]">{alert.created_at}</span>
                          </div>
                          <p className="mt-1 text-slate-800 font-medium leading-snug">{alert.message}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">{alert.state} • {alert.district}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile & Role Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowRoleMenu(!showRoleMenu)}
                className="flex items-center space-x-2 bg-govnavy-700 hover:bg-govnavy-600 px-3 py-1.5 rounded-xl text-xs transition border border-govnavy-600 shadow-sm"
              >
                <div className={`w-6 h-6 rounded-full font-bold flex items-center justify-center text-xs text-white ${
                  user?.role === 'DoSJE Official' ? 'bg-amber-500' :
                  user?.role === 'PMU Team' ? 'bg-blue-500' : 'bg-emerald-500'
                }`}>
                  {user?.role === 'DoSJE Official' ? '🏛️' : user?.role === 'PMU Team' ? '👮' : '📍'}
                </div>
                <div className="text-left hidden md:block">
                  <div className="font-semibold text-white leading-tight">{user?.name}</div>
                  <div className="text-[10px] text-slate-300">{user?.role} ({user?.region})</div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* Role Switcher Menu */}
              {showRoleMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl py-2 z-50 text-slate-800 border border-slate-200">
                  <div className="px-3 py-1.5 border-b border-slate-100 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                    Switch Demo Role
                  </div>
                  {demoRoles.map((r) => (
                    <button
                      key={r.email}
                      onClick={() => {
                        onSwitchRole(r);
                        setShowRoleMenu(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs hover:bg-slate-50 transition flex items-center justify-between ${
                        user?.email === r.email ? 'bg-blue-50 font-bold text-govnavy-800' : 'text-slate-700'
                      }`}
                    >
                      <div>
                        <div className="font-bold">{r.name}</div>
                        <div className="text-[10px] text-slate-500">{r.role} • {r.region}</div>
                      </div>
                      {user?.email === r.email && (
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      )}
                    </button>
                  ))}
                  <div className="border-t border-slate-100 mt-1 pt-1">
                    <button
                      onClick={() => {
                        setShowRoleMenu(false);
                        onLogout();
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-rose-600 hover:bg-rose-50 transition flex items-center space-x-2 font-bold"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out / Return to Login</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* DIRECT PROMINENT LOGOUT BUTTON */}
            <button
              onClick={onLogout}
              className="flex items-center space-x-1 bg-slate-800/80 hover:bg-rose-600 text-slate-300 hover:text-white px-2.5 sm:px-3 py-1.5 rounded-xl text-xs transition border border-slate-700 hover:border-rose-500 shadow-sm"
              title="Logout session and return to login screen"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline font-semibold">Logout</span>
            </button>

          </div>

        </div>
      </div>
    </header>
  );
}

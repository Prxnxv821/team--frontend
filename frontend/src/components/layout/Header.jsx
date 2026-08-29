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
  Building2
} from 'lucide-react';
import { api } from '../../services/api';

export default function Header({ 
  user, 
  onLogout, 
  onSwitchRole, 
  onOpenDemo, 
  onRefresh, 
  activeAlerts = [] 
}) {
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showAlertsMenu, setShowAlertsMenu] = useState(false);

  const demoRoles = [
    { name: "Dr. Rajesh Verma", role: "DoSJE Official", region: "National", email: "official@dosje.gov.in" },
    { name: "Vikram Rathore", role: "PMU Team", region: "West Zone", email: "pmu@dosje.gov.in" },
    { name: "Smt. Priya Sharma", role: "State Authority", region: "Maharashtra", email: "state@dosje.gov.in" }
  ];

  return (
    <header className="bg-govnavy-800 text-white shadow-md sticky top-0 z-40 border-b border-govnavy-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand & Emblem */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-inner border border-slate-200">
              <span className="text-xl font-bold text-govnavy-800">🏛️</span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
                  DoSJE Smart Monitor
                  <span className="text-[10px] uppercase font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-1.5 py-0.5 rounded">
                    SIH 2026
                  </span>
                </h1>
              </div>
              <p className="text-xs text-slate-300 font-medium hidden sm:block">
                Ministry of Social Justice & Empowerment • Problem 26095
              </p>
            </div>
          </div>

          {/* Center / Action Bar: Run Demo Scenario */}
          <div className="flex items-center space-x-3">
            <button
              onClick={onOpenDemo}
              className="flex items-center space-x-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold px-3.5 py-1.5 rounded-lg shadow-lg hover:shadow-amber-500/20 transition-all duration-200 text-xs sm:text-sm animate-pulse-slow"
              title="Run interactive 2-minute judge demonstration"
            >
              <PlayCircle className="w-4 h-4 text-slate-950 fill-amber-300" />
              <span>🎬 RUN DEMO SCENARIO</span>
            </button>

            {/* Refresh Button */}
            <button
              onClick={onRefresh}
              className="p-2 text-slate-300 hover:text-white hover:bg-govnavy-700 rounded-lg transition"
              title="Refresh Telemetry"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            {/* Live Alerts Bell */}
            <div className="relative">
              <button
                onClick={() => setShowAlertsMenu(!showAlertsMenu)}
                className="p-2 text-slate-300 hover:text-white hover:bg-govnavy-700 rounded-lg transition relative"
                title="Live Governance Alerts"
              >
                <Bell className="w-4 h-4" />
                {activeAlerts.length > 0 && (
                  <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                    {activeAlerts.length}
                  </span>
                )}
              </button>

              {/* Alerts Dropdown Drawer */}
              {showAlertsMenu && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-2xl py-2 z-50 text-slate-800 border border-slate-200">
                  <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                    <span className="font-bold text-sm text-govnavy-800 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                      Active Governance Alerts ({activeAlerts.length})
                    </span>
                    <span className="text-[11px] text-slate-500">Live Feed</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {activeAlerts.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-500">
                        <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto mb-1" />
                        All centers operating within normal parameters.
                      </div>
                    ) : (
                      activeAlerts.map((alert) => (
                        <div key={alert.id} className="p-3 hover:bg-slate-50 transition text-xs">
                          <div className="flex items-center justify-between font-semibold">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                              alert.severity === 'Critical' 
                                ? 'bg-rose-100 text-rose-700' 
                                : 'bg-amber-100 text-amber-700'
                            }`}>
                              {alert.alert_type}
                            </span>
                            <span className="text-slate-400 text-[10px]">{alert.created_at}</span>
                          </div>
                          <p className="mt-1 text-slate-700 font-medium">{alert.message}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">{alert.state} • {alert.district}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile & Role Switcher */}
            <div className="relative">
              <button
                onClick={() => setShowRoleMenu(!showRoleMenu)}
                className="flex items-center space-x-2 bg-govnavy-700 hover:bg-govnavy-600 px-3 py-1.5 rounded-lg text-xs transition border border-govnavy-600"
              >
                <div className="w-6 h-6 rounded-full bg-amber-400/20 text-amber-300 font-bold flex items-center justify-center text-xs">
                  {user?.role?.charAt(0) || 'U'}
                </div>
                <div className="text-left hidden md:block">
                  <div className="font-semibold text-white leading-tight">{user?.name}</div>
                  <div className="text-[10px] text-slate-300">{user?.role} ({user?.region})</div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* Role Switcher Menu */}
              {showRoleMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-2xl py-2 z-50 text-slate-800 border border-slate-200">
                  <div className="px-3 py-1.5 border-b border-slate-100 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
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
                        <div className="font-semibold">{r.name}</div>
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
                      className="w-full text-left px-3 py-2 text-xs text-rose-600 hover:bg-rose-50 transition flex items-center space-x-2 font-medium"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out / Return to Login</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>
      </div>
    </header>
  );
}

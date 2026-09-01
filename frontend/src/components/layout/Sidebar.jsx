import React from 'react';
import { 
  LayoutDashboard, 
  MapPin, 
  Shuffle, 
  BrainCircuit, 
  Video, 
  PhoneCall, 
  ClipboardCheck, 
  BarChart3,
  Shield,
  Activity,
  AlertCircle,
  Layers,
  LogOut,
  Sparkles,
  Users,
  ShieldCheck,
  X
} from 'lucide-react';

export default function Sidebar({ 
  currentTab, 
  setTab, 
  user, 
  onLogout, 
  anomalyCount = 0, 
  dueInspectionCount = 0,
  isOpen = false,
  onClose = () => {}
}) {
  const navItems = [
    {
      id: 'overview',
      label: 'Overview',
      icon: LayoutDashboard,
      roles: ['DoSJE Official', 'PMU Team', 'State Authority'],
      badge: null,
      desc: user?.role === 'PMU Team' ? 'Field Inspector Center' : user?.role === 'State Authority' ? 'State Governance' : 'National KPIs & Alerts'
    },
    {
      id: 'projects',
      label: 'Project Monitoring',
      icon: MapPin,
      roles: ['DoSJE Official', 'PMU Team', 'State Authority'],
      badge: null,
      desc: '75+ Monitored Centers'
    },
    {
      id: 'assignments',
      label: 'Smart Inspection Assignment',
      icon: Shuffle,
      roles: ['DoSJE Official', 'State Authority'],
      badge: dueInspectionCount > 0 ? `${dueInspectionCount} Due` : null,
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
      desc: 'Anti-Bias Random Dispatch'
    },
    {
      id: 'ai_analytics',
      label: 'AI Anomaly Analytics',
      icon: BrainCircuit,
      roles: ['DoSJE Official', 'State Authority'],
      badge: anomalyCount > 0 ? `${anomalyCount} Flags` : null,
      badgeColor: 'bg-rose-100 text-rose-800 border-rose-300',
      desc: 'Isolation Forest Pipeline'
    },
    {
      id: 'monitoring',
      label: 'Smart CCTV Monitoring',
      icon: Video,
      roles: ['DoSJE Official', 'PMU Team', 'State Authority'],
      badge: 'AI ACTIVE',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      desc: 'Presence & Cross-Verification'
    },
    {
      id: 'biometrics',
      label: 'Biometric De-Duplication',
      icon: Activity,
      roles: ['DoSJE Official', 'PMU Team', 'State Authority'],
      badge: 'GHOST HUNTER',
      badgeColor: 'bg-rose-100 text-rose-800 border-rose-300',
      desc: 'Anti-Ghost Subsidy Engine'
    },
    {
      id: 'citizen',
      label: 'Citizen Grievance Portal',
      icon: Users,
      roles: ['DoSJE Official', 'PMU Team', 'State Authority'],
      badge: 'PUBLIC',
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
      desc: 'Whistleblower Redressal'
    },
    {
      id: 'vc_verification',
      label: 'Random VC Verification',
      icon: PhoneCall,
      roles: ['DoSJE Official', 'State Authority'],
      badge: null,
      desc: 'Surprise Beneficiary Call'
    },
    {
      id: 'inspections',
      label: 'Field Audit (Mobile App)',
      icon: ClipboardCheck,
      roles: ['DoSJE Official', 'PMU Team', 'State Authority'],
      badge: 'GPS Lock',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      desc: 'Geo-Tagged Field Audits'
    },
    {
      id: 'security',
      label: 'DPDP & Security Audit',
      icon: ShieldCheck,
      roles: ['DoSJE Official', 'State Authority'],
      badge: 'DPDP 2023',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      desc: 'Forensic Access Ledger'
    },
    {
      id: 'blockchain',
      label: 'Blockchain Audit Ledger',
      icon: Layers,
      roles: ['DoSJE Official', 'State Authority'],
      badge: 'SHA-256',
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
      desc: 'Immutable Transparency'
    },
    {
      id: 'analytics',
      label: 'Analytics & Governance',
      icon: BarChart3,
      roles: ['DoSJE Official', 'State Authority'],
      badge: 'Reports',
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-300',
      desc: 'Trends & Export Reports'
    }
  ];

  const handleItemSelect = (itemId) => {
    setTab(itemId);
    if (onClose) onClose();
  };

  const renderNavContent = (isMobile = false) => (
    <div className="flex flex-col h-full select-none">
      {/* Role Context Pill */}
      <div className="p-4 border-b border-slate-800/80 bg-slate-950/40">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
            Governance Role
          </span>
          {isMobile ? (
            <button 
              onClick={onClose}
              className="p-1 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <span className="text-[9px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/40 px-1.5 py-0.2 rounded">
              DEMO SESSION
            </span>
          )}
        </div>
        <div className="flex items-center space-x-2 mt-1">
          <div className={`w-2.5 h-2.5 rounded-full ${
            user?.role === 'DoSJE Official' ? 'bg-amber-400' :
            user?.role === 'PMU Team' ? 'bg-blue-400' : 'bg-emerald-400'
          }`} />
          <span className="text-xs font-black text-white tracking-wide">
            {user?.role}
          </span>
        </div>
        <div className="text-[11px] text-slate-400 mt-0.5">
          Zone / Jurisdiction: <span className="text-slate-200 font-bold">{user?.region}</span>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          Core Modules
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => handleItemSelect(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 group ${
                isActive
                  ? 'bg-govnavy-800 text-white font-semibold shadow-md shadow-govnavy-900/50 border border-govnavy-600'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <div className="flex items-center space-x-3 text-left">
                <Icon className={`w-4 h-4 flex-shrink-0 transition ${
                  isActive ? 'text-amber-400' : 'text-slate-400 group-hover:text-slate-200'
                }`} />
                <div>
                  <div className="leading-tight">{item.label}</div>
                  <div className={`text-[10px] font-normal ${isActive ? 'text-slate-300' : 'text-slate-400'}`}>
                    {item.desc}
                  </div>
                </div>
              </div>

              {item.badge && (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border ${item.badgeColor}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer with Sign Out Button & Tagline */}
      <div className="p-3 m-3 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <div className="font-bold text-slate-300 flex items-center gap-1">
            <Activity className="w-3.5 h-3.5 text-amber-400" />
            <span>Governance Loop</span>
          </div>
        </div>
        
        <div className="text-[9px] leading-relaxed text-slate-400 font-mono border-t border-slate-800/80 pt-1.5">
          MONITOR ➔ DETECT ➔ FLAG ➔ ASSIGN ➔ INSPECT ➔ VERIFY
        </div>

        {onLogout && (
          <button
            onClick={() => {
              if (onClose) onClose();
              onLogout();
            }}
            className="w-full mt-1 bg-slate-900 hover:bg-rose-950/80 text-slate-400 hover:text-rose-200 border border-slate-800 hover:border-rose-600/60 rounded-xl py-2 px-3 text-xs font-bold transition flex items-center justify-center space-x-2"
          >
            <LogOut className="w-3.5 h-3.5 text-rose-400" />
            <span>Sign Out Session</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* 1. Desktop Persistent Sidebar (md:flex) */}
      <aside className="hidden md:flex w-64 bg-slate-900 text-slate-300 flex-shrink-0 flex-col border-r border-slate-800 select-none min-h-[calc(100vh-4rem)]">
        {renderNavContent(false)}
      </aside>

      {/* 2. Mobile Drawer Navigation Overlay (md:hidden) */}
      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity"
            onClick={onClose}
          />
          {/* Slide-over Container */}
          <div className="relative w-72 max-w-[85vw] bg-slate-900 text-slate-300 h-full shadow-2xl border-r border-slate-800 flex flex-col z-10 animate-fadeIn">
            {renderNavContent(true)}
          </div>
        </div>
      )}
    </>
  );
}

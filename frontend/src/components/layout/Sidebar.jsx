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
  Layers
} from 'lucide-react';

export default function Sidebar({ currentTab, setTab, user, anomalyCount = 0, dueInspectionCount = 0 }) {
  const navItems = [
    {
      id: 'overview',
      label: 'Overview',
      icon: LayoutDashboard,
      roles: ['DoSJE Official', 'PMU Team', 'State Authority'],
      badge: null,
      desc: 'National & Regional KPIs'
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
      label: 'Live Monitoring',
      icon: Video,
      roles: ['DoSJE Official', 'PMU Team', 'State Authority'],
      badge: 'LIVE',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      desc: 'Simulated CCTV Feeds'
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

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex-shrink-0 flex flex-col border-r border-slate-800 select-none min-h-[calc(100vh-4rem)]">
      
      {/* Role Context Pill */}
      <div className="p-4 border-b border-slate-800/80 bg-slate-950/40">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
          Active Governance Role
        </div>
        <div className="flex items-center space-x-2">
          <div className={`w-2.5 h-2.5 rounded-full ${
            user?.role === 'DoSJE Official' ? 'bg-amber-400' :
            user?.role === 'PMU Team' ? 'bg-blue-400' : 'bg-emerald-400'
          }`} />
          <span className="text-xs font-bold text-white tracking-wide">
            {user?.role}
          </span>
        </div>
        <div className="text-[11px] text-slate-400 mt-0.5">
          Zone: <span className="text-slate-200 font-medium">{user?.region}</span>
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
          const isRoleHighlighted = (user?.role === 'PMU Team' && item.id === 'inspections') ||
                                    (user?.role === 'DoSJE Official' && item.id === 'ai_analytics');

          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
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

      {/* Workflow Tagline Footer */}
      <div className="p-3.5 m-3 rounded-xl bg-slate-950/60 border border-slate-800 text-[11px] text-slate-400">
        <div className="font-bold text-slate-300 mb-1 flex items-center gap-1">
          <Activity className="w-3.5 h-3.5 text-amber-400" />
          Governance Loop
        </div>
        <div className="text-[10px] leading-relaxed text-slate-400 font-mono">
          MONITOR ➔ DETECT ➔ FLAG ➔ ASSIGN ➔ INSPECT ➔ VERIFY ➔ GOVERN
        </div>
      </div>

    </aside>
  );
}

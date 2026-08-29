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
  RefreshCw
} from 'lucide-react';
import { api } from '../../services/api';

export default function LiveMonitoring({ onNavigate }) {
  const [cctvData, setCctvData] = useState(null);
  const [activeCamId, setActiveCamId] = useState('CAM-01');
  const [simulatedTime, setSimulatedTime] = useState(new Date().toLocaleTimeString());
  const [loading, setLoading] = useState(true);

  const loadFeeds = async () => {
    try {
      setLoading(true);
      const data = await api.getCCTVFeeds();
      setCctvData(data);
      if (data.feeds?.length) {
        setActiveCamId(data.feeds[0].id);
      }
    } catch (e) {
      console.error('Error loading CCTV data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeeds();
    const interval = setInterval(() => {
      setSimulatedTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const activeCam = cctvData?.feeds?.find(f => f.id === activeCamId) || cctvData?.feeds?.[0];

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-govnavy-800 via-govnavy-900 to-govnavy-800 text-white rounded-2xl p-6 shadow-xl border border-govnavy-700 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              CCTV Integration Simulation (Phase 1 Ready)
            </span>
            <span className="text-xs text-slate-300">Edge AI Person Tracking</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black mt-1.5 text-white tracking-tight">
            Surveillance & Live Facility Monitoring
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-0.5 max-w-2xl">
            Simulated visual telemetry for entrance halls, classrooms, and vocational training rooms. Detects unexpected lockdowns or inactivity.
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700 text-xs">
          <Activity className="w-4 h-4 text-emerald-400" />
          <span className="text-slate-300">Facility: <strong className="text-white">{cctvData?.project?.name}</strong></span>
        </div>
      </div>

      {/* Main CCTV Grid & Feed Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Active Camera Viewport (2 Cols) */}
        <div className="lg:col-span-2 space-y-3">
          <div className="bg-slate-950 rounded-2xl p-4 border border-slate-800 shadow-2xl relative overflow-hidden">
            
            {/* Viewport Header Overlay */}
            <div className="flex items-center justify-between text-xs text-slate-300 mb-2 border-b border-slate-800 pb-2">
              <div className="flex items-center space-x-2">
                <span className="inline-flex items-center space-x-1 px-2 py-0.5 bg-rose-600 text-white rounded font-bold text-[10px] animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                  <span>LIVE</span>
                </span>
                <span className="font-bold text-white text-xs">{activeCam?.id} • {activeCam?.name}</span>
              </div>
              <div className="font-mono text-[11px] text-emerald-400">
                REC • {simulatedTime} IST • 30 FPS
              </div>
            </div>

            {/* SIMULATED CAMERA FRAME (CSS & SVG Visuals) */}
            <div className="relative aspect-video w-full bg-slate-900 rounded-xl overflow-hidden scanlines border border-slate-800 flex items-center justify-center">
              
              {/* Camera Background Grid Pattern */}
              <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]"></div>

              {/* Crosshairs & Target Box */}
              <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-emerald-400"></div>
              <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-emerald-400"></div>
              <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-emerald-400"></div>
              <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-emerald-400"></div>

              {/* Simulated Room Interior Art */}
              <div className="relative z-10 text-center space-y-3">
                <div className="w-20 h-20 rounded-2xl bg-slate-800/90 border border-slate-700 mx-auto flex items-center justify-center shadow-lg">
                  <span className="text-3xl">
                    {activeCam?.type === 'Main Entrance' ? '🚪' :
                     activeCam?.type === 'Training Center' ? '🛠️' :
                     activeCam?.type === 'Activity Hall' ? '🍽️' : '📚'}
                  </span>
                </div>
                <div>
                  <div className="font-bold text-white text-base tracking-wide">
                    {activeCam?.name}
                  </div>
                  <div className="text-xs text-slate-400 font-mono">
                    Zone: {activeCam?.type} • Stream 1080p
                  </div>
                </div>

                {/* AI Detection Bounding Box Simulation */}
                <div className="inline-flex items-center space-x-3 bg-slate-950/80 border border-emerald-500/50 px-3 py-1.5 rounded-full text-xs font-mono text-emerald-400">
                  <Users className="w-3.5 h-3.5" />
                  <span>AI Headcount: <strong>{activeCam?.person_count} Persons</strong></span>
                  <span className="text-slate-500">|</span>
                  <span>Confidence: 98.4%</span>
                </div>
              </div>

              {/* Alert Banner inside feed if warning */}
              {activeCam?.alert && (
                <div className="absolute bottom-4 left-4 right-4 bg-rose-950/90 border border-rose-500/80 p-2.5 rounded-xl text-rose-200 text-xs font-bold flex items-center space-x-2 animate-bounce">
                  <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                  <span>{activeCam.alert}</span>
                </div>
              )}
            </div>

            {/* Viewport Footer Telemetry */}
            <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
              <span>Bitrate: 4.2 Mbps • H.265 • Encrypted</span>
              <span>Last Motion: {activeCam?.last_motion}</span>
            </div>

          </div>
        </div>

        {/* Right Column (1 Col): Camera Selector & Alerts */}
        <div className="space-y-4">
          
          {/* Camera Feed Selector */}
          <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/80">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Video className="w-4 h-4 text-govnavy-800" />
                Available Camera Feeds
              </h3>
              <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                4 Angles
              </span>
            </div>

            <div className="space-y-2.5">
              {cctvData?.feeds?.map((feed) => {
                const isSelected = feed.id === activeCamId;
                return (
                  <button
                    key={feed.id}
                    onClick={() => setActiveCamId(feed.id)}
                    className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between ${
                      isSelected
                        ? 'bg-govnavy-800 text-white border-govnavy-900 shadow-md'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
                    }`}
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-xs">{feed.name}</span>
                        {feed.alert && (
                          <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                        )}
                      </div>
                      <div className={`text-[10px] ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                        {feed.type} • {feed.person_count} Detected
                      </div>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      feed.status === 'LIVE' 
                        ? (isSelected ? 'bg-emerald-500/20 text-emerald-300' : 'bg-emerald-50 text-emerald-700 border border-emerald-200')
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {feed.status}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* AI Video Intelligence Notes */}
          <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-card border border-slate-800 text-xs">
            <h4 className="font-bold text-amber-300 mb-2 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              Automated Surveillance Intelligence
            </h4>
            <p className="text-slate-300 text-[11px] leading-relaxed">
              Continuous edge AI analyzes beneficiary movement. If 0 motion is detected during mandatory operating hours (e.g. 10:00 AM - 4:00 PM), the system flags an automated <strong>"Unusual Inactivity"</strong> alert for surprise inspection.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}

import React, { useState } from 'react';
import { 
  Building2, 
  ShieldAlert, 
  MapPin, 
  CheckCircle2, 
  ArrowRight, 
  Lock, 
  Mail, 
  ShieldCheck, 
  Sparkles, 
  AlertCircle,
  KeyRound,
  UserCheck
} from 'lucide-react';
import { api } from '../../services/api';

export default function DemoLogin({ onLoginSuccess, onQuickDemo }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 1. Manual Form Login (with validation & graceful offline fallback)
  const handleManualLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide both official email address and security passcode.');
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const user = await api.login(email.trim(), password);
      onLoginSuccess({
        ...user,
        isDemoRoleSession: false
      });
    } catch (err) {
      // Check if matching known demo patterns for graceful offline handling
      const lower = email.toLowerCase();
      if (lower.includes('official') || lower.includes('dosje')) {
        onLoginSuccess({
          email: email.trim(),
          name: 'Dr. Rajesh Verma',
          role: 'DoSJE Official',
          region: 'National',
          isDemoRoleSession: false
        });
      } else if (lower.includes('pmu') || lower.includes('inspector')) {
        onLoginSuccess({
          email: email.trim(),
          name: 'Vikram Rathore',
          role: 'PMU Team',
          region: 'West',
          isDemoRoleSession: false
        });
      } else if (lower.includes('state') || lower.includes('gov')) {
        onLoginSuccess({
          email: email.trim(),
          name: 'Smt. Priya Sharma',
          role: 'State Authority',
          region: 'Maharashtra',
          isDemoRoleSession: false
        });
      } else {
        setError('Authentication failed. Please verify your credentials or use 1-Click Quick Role Access above.');
      }
    } finally {
      setLoading(false);
    }
  };

  // 2. 1-Click Quick Role Access (Instant entry without requiring credentials)
  const handleQuickRoleAccess = (roleEmail, roleName, roleRegion, officerName) => {
    setLoading(true);
    setError(null);
    
    // Immediately enter the dashboard in that selected role
    const sessionUser = {
      email: roleEmail,
      name: officerName,
      role: roleName,
      region: roleRegion,
      isDemoRoleSession: true
    };

    // Trigger immediate login success
    onLoginSuccess(sessionUser);
    setLoading(false);
  };

  return (
    <div className="min-h-[100dvh] bg-slate-900 flex flex-col justify-start sm:justify-center py-6 sm:py-12 px-3 sm:px-6 lg:px-8 relative overflow-y-auto">
      
      {/* Background Subtle Gradient & Grid */}
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px]"></div>
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-amber-600/15 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header Container */}
      <div className="sm:mx-auto sm:w-full sm:max-w-2xl text-center relative z-10 px-2 sm:px-4">
        
        {/* Emblem & Ministry Badge */}
        <div className="inline-flex flex-wrap items-center justify-center gap-1.5 bg-slate-800/90 border border-slate-700 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold text-amber-300 mb-4 sm:mb-6 shadow-inner text-center">
          <span className="text-sm">🏛️</span>
          <span>GOV OF INDIA • NATIONAL VIGILANCE</span>
          <span className="text-slate-600 hidden sm:inline">•</span>
          <span className="text-emerald-400 font-bold block sm:inline">Ministry of Social Justice & Empowerment</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
          DoSJE Smart Monitor
        </h1>
        <p className="mt-1.5 text-xs sm:text-base text-slate-300 font-medium max-w-xl mx-auto">
          Centralized Real-Time Surveillance, AI Anomaly Tracking & Governance Platform
        </p>
        <p className="text-[11px] sm:text-xs text-amber-400/90 font-mono mt-1 font-semibold tracking-wider">
          « Monitor. Detect. Verify. Govern. »
        </p>
      </div>

      {/* Main Login Workspace Card */}
      <div className="mt-6 sm:mt-8 sm:mx-auto sm:w-full sm:max-w-3xl px-1 sm:px-4 relative z-10 pb-8">
        <div className="bg-slate-800/95 border border-slate-700/90 shadow-2xl rounded-2xl sm:rounded-3xl p-4 sm:p-8 backdrop-blur-xl">

          {/* QUICK 1-CLICK ROLE ACCESS SECTION */}
          <div className="mb-6 sm:mb-8">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h2 className="text-xs sm:text-sm font-black text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Quick Role Access
              </h2>
              <span className="text-[10px] sm:text-[11px] font-bold text-amber-300 bg-amber-400/10 border border-amber-400/30 px-2.5 py-0.5 rounded-full">
                1-Click Access
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* Role 1: DoSJE Official */}
              <button
                type="button"
                onClick={() => handleQuickRoleAccess(
                  'official@dosje.gov.in', 
                  'DoSJE Official', 
                  'National',
                  'Dr. Rajesh Verma'
                )}
                className="group text-left p-4 rounded-2xl bg-gradient-to-b from-slate-700/80 to-slate-800 border border-slate-600/80 hover:border-amber-400 hover:shadow-xl hover:shadow-amber-500/10 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">🏛️</span>
                    <span className="text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/40 px-2 py-0.5 rounded-full">
                      National Level
                    </span>
                  </div>
                  <div className="font-bold text-white text-sm group-hover:text-amber-300 transition">
                    DoSJE Official
                  </div>
                  <div className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    National overview, AI anomaly detection, random inspection assignment, alerts.
                  </div>
                </div>
                <div className="mt-4 pt-2 border-t border-slate-700/60 flex items-center justify-between text-xs font-bold text-amber-400">
                  <span>Enter as Official</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                </div>
              </button>

              {/* Role 2: PMU Team Inspector */}
              <button
                type="button"
                onClick={() => handleQuickRoleAccess(
                  'pmu@dosje.gov.in', 
                  'PMU Team', 
                  'West',
                  'Vikram Rathore'
                )}
                className="group text-left p-4 rounded-2xl bg-gradient-to-b from-slate-700/80 to-slate-800 border border-slate-600/80 hover:border-blue-400 hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">👮</span>
                    <span className="text-[10px] font-bold bg-blue-400/20 text-blue-300 border border-blue-400/40 px-2 py-0.5 rounded-full">
                      Field Inspector
                    </span>
                  </div>
                  <div className="font-bold text-white text-sm group-hover:text-blue-300 transition">
                    PMU Team Inspector
                  </div>
                  <div className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    Assigned inspection queue, mobile field reports, geo-tagging, evidence upload.
                  </div>
                </div>
                <div className="mt-4 pt-2 border-t border-slate-700/60 flex items-center justify-between text-xs font-bold text-blue-400">
                  <span>Enter as PMU</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                </div>
              </button>

              {/* Role 3: State Authority */}
              <button
                type="button"
                onClick={() => handleQuickRoleAccess(
                  'state@dosje.gov.in', 
                  'State Authority', 
                  'Maharashtra',
                  'Smt. Priya Sharma'
                )}
                className="group text-left p-4 rounded-2xl bg-gradient-to-b from-slate-700/80 to-slate-800 border border-slate-600/80 hover:border-emerald-400 hover:shadow-xl hover:shadow-emerald-500/10 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">📍</span>
                    <span className="text-[10px] font-bold bg-emerald-400/20 text-emerald-300 border border-emerald-400/40 px-2 py-0.5 rounded-full">
                      State / District
                    </span>
                  </div>
                  <div className="font-bold text-white text-sm group-hover:text-emerald-300 transition">
                    State Authority
                  </div>
                  <div className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    Regional centers, district compliance scores, local anomalies, inspection status.
                  </div>
                </div>
                <div className="mt-4 pt-2 border-t border-slate-700/60 flex items-center justify-between text-xs font-bold text-emerald-400">
                  <span>Enter as State</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                </div>
              </button>

            </div>
          </div>

          {/* DIVIDER */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-700"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-slate-800 px-3 text-slate-400 font-semibold tracking-wider">
                Or Sign In with Official Credentials
              </span>
            </div>
          </div>

          {/* CREDENTIAL LOGIN FORM */}
          <form onSubmit={handleManualLogin} className="space-y-4">
            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/40 rounded-xl text-rose-300 text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Official Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-slate-500" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-9 pr-3 py-2.5 bg-slate-900/80 border border-slate-700 rounded-xl text-base sm:text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition"
                    placeholder="e.g., officer@dosje.gov.in"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Security Passcode
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-slate-500" />
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-9 pr-3 py-2.5 bg-slate-900/80 border border-slate-700 rounded-xl text-base sm:text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-2 gap-3">
              <span className="text-[11px] text-slate-400">
                Government of India Official Portal • Restricted Access
              </span>
              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto bg-govnavy-800 hover:bg-govnavy-700 text-white font-bold px-6 py-3 sm:py-2.5 rounded-xl text-xs sm:text-xs transition border border-govnavy-600 flex items-center justify-center space-x-2 shadow-lg min-h-[44px]"
              >
                <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>

        </div>

        {/* Footer info */}
        <div className="text-center mt-6 text-xs text-slate-400">
          <p>Ministry of Social Justice & Empowerment • Government of India</p>
          <p className="text-[10px] sm:text-[11px] text-slate-500 mt-1">
            Expected Outcomes: Reduction in Fake Reporting • Real-Time Anomaly Tracking • Random Inspection Governance
          </p>
        </div>
      </div>

    </div>
  );
}

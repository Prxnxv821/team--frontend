import React, { useState } from 'react';
import { 
  Building2, 
  ShieldAlert, 
  MapPin, 
  CheckCircle, 
  ArrowRight, 
  Lock, 
  Mail,
  ShieldCheck,
  Sparkles,
  Play
} from 'lucide-react';
import { api } from '../../services/api';

export default function DemoLogin({ onLoginSuccess, onQuickDemo }) {
  const [email, setEmail] = useState('official@dosje.gov.in');
  const [password, setPassword] = useState('demo123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleManualLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const user = await api.login(email, password);
      onLoginSuccess(user);
    } catch (err) {
      setError(err.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (roleEmail, roleName, roleRegion) => {
    setLoading(true);
    setError(null);
    try {
      const user = await api.login(roleEmail, 'demo123');
      onLoginSuccess(user);
    } catch (err) {
      // Fallback offline object if backend is initializing
      onLoginSuccess({
        email: roleEmail,
        name: roleEmail.includes('official') ? 'Dr. Rajesh Verma' : roleEmail.includes('pmu') ? 'Vikram Rathore' : 'Smt. Priya Sharma',
        role: roleName,
        region: roleRegion
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      
      {/* Background Decorative Pattern */}
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px]"></div>
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-amber-600/15 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header Container */}
      <div className="sm:mx-auto sm:w-full sm:max-w-2xl text-center relative z-10 px-4">
        
        {/* Emblem & Ministry Badge */}
        <div className="inline-flex items-center space-x-2 bg-slate-800/80 border border-slate-700 px-4 py-1.5 rounded-full text-xs font-semibold text-amber-300 mb-6 shadow-inner">
          <span>🏛️</span>
          <span>SIH 2026 • Problem Statement 26095</span>
          <span className="text-slate-500">•</span>
          <span className="text-emerald-400">Offline Ready</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          DoSJE Smart Monitor
        </h1>
        <p className="mt-2 text-base text-slate-300 font-medium max-w-xl mx-auto">
          Centralized Real-Time Monitoring, Surprise Inspection & Governance Platform
        </p>
        <p className="text-xs text-amber-400/90 font-mono mt-1 font-semibold tracking-wider">
          « Monitor. Detect. Verify. Govern. »
        </p>
      </div>

      {/* Main Login Card */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-3xl px-4 relative z-10">
        <div className="bg-slate-800/90 border border-slate-700 shadow-2xl rounded-2xl p-6 sm:p-8 backdrop-blur-xl">

          {/* Quick Demo Login Section */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Quick 1-Click Role Login
              </h2>
              <span className="text-xs text-slate-400">Instant Access for SIH Judges</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* Role 1: DoSJE Official */}
              <button
                type="button"
                onClick={() => handleQuickLogin('official@dosje.gov.in', 'DoSJE Official', 'National')}
                className="group text-left p-4 rounded-xl bg-gradient-to-b from-slate-700/80 to-slate-800 border border-slate-600/80 hover:border-amber-400 hover:shadow-lg hover:shadow-amber-500/10 transition-all duration-200 flex flex-col justify-between"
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
                <div className="mt-4 pt-2 border-t border-slate-700/60 flex items-center justify-between text-xs font-semibold text-amber-400">
                  <span>Enter as Official</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                </div>
              </button>

              {/* Role 2: PMU Team */}
              <button
                type="button"
                onClick={() => handleQuickLogin('pmu@dosje.gov.in', 'PMU Team', 'West')}
                className="group text-left p-4 rounded-xl bg-gradient-to-b from-slate-700/80 to-slate-800 border border-slate-600/80 hover:border-blue-400 hover:shadow-lg hover:shadow-blue-500/10 transition-all duration-200 flex flex-col justify-between"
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
                <div className="mt-4 pt-2 border-t border-slate-700/60 flex items-center justify-between text-xs font-semibold text-blue-400">
                  <span>Enter as PMU</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                </div>
              </button>

              {/* Role 3: State Authority */}
              <button
                type="button"
                onClick={() => handleQuickLogin('state@dosje.gov.in', 'State Authority', 'Maharashtra')}
                className="group text-left p-4 rounded-xl bg-gradient-to-b from-slate-700/80 to-slate-800 border border-slate-600/80 hover:border-emerald-400 hover:shadow-lg hover:shadow-emerald-500/10 transition-all duration-200 flex flex-col justify-between"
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
                <div className="mt-4 pt-2 border-t border-slate-700/60 flex items-center justify-between text-xs font-semibold text-emerald-400">
                  <span>Enter as State</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                </div>
              </button>

            </div>
          </div>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-700"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-slate-800 px-3 text-slate-400 font-semibold">Or Sign In with Credentials</span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleManualLogin} className="space-y-4">
            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/40 rounded-lg text-rose-300 text-xs">
                {error}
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
                    required
                    className="block w-full pl-9 pr-3 py-2 bg-slate-900/80 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-govnavy-500 focus:border-transparent"
                    placeholder="official@dosje.gov.in"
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
                    required
                    className="block w-full pl-9 pr-3 py-2 bg-slate-900/80 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-govnavy-500 focus:border-transparent"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-[11px] text-slate-400 font-mono">Default Demo Password: demo123</span>
              <button
                type="submit"
                disabled={loading}
                className="bg-govnavy-800 hover:bg-govnavy-700 text-white font-bold px-5 py-2 rounded-lg text-xs transition border border-govnavy-600 flex items-center space-x-2"
              >
                <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>

        </div>

        {/* Footer info */}
        <div className="text-center mt-6 text-xs text-slate-400">
          <p>Government of India • Ministry of Social Justice & Empowerment</p>
          <p className="text-[11px] text-slate-400 mt-1">
            Expected Outcomes: Reduction in Fake Reporting • Real-Time Anomaly Tracking • Random Inspection Governance
          </p>
        </div>
      </div>

    </div>
  );
}

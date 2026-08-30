import React, { useState, useEffect } from 'react';
import { 
  PlayCircle, 
  CheckCircle2, 
  AlertTriangle, 
  BrainCircuit, 
  Shuffle, 
  MapPin, 
  ClipboardCheck, 
  ShieldCheck, 
  TrendingUp, 
  X, 
  ArrowRight, 
  RotateCcw, 
  Zap, 
  Sparkles,
  Clock
} from 'lucide-react';
import { api } from '../../services/api';

export default function DemoScenarioModal({ isOpen, onClose, onRefreshData, onNavigate }) {
  const [currentStep, setCurrentStep] = useState(0); // 0 = Ready to start, 1..9 = Active steps, 10 = Completed
  const [stepData, setStepData] = useState({});
  const [loading, setLoading] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);

  const scenarioSteps = [
    { num: 1, label: 'Attendance Drop', icon: TrendingUp, desc: 'Simulate sudden attendance collapse' },
    { num: 2, label: 'AI Anomaly', icon: BrainCircuit, desc: 'Isolation Forest detects pattern' },
    { num: 3, label: 'Flag High Risk', icon: AlertTriangle, desc: 'Project classified as HIGH RISK' },
    { num: 4, label: 'Real-Time Alert', icon: Zap, desc: 'Critical alert dispatched to Desk' },
    { num: 5, label: 'Recommend Audit', icon: ShieldCheck, desc: 'AI recommends surprise inspection' },
    { num: 6, label: 'Auto-Assign PMU', icon: Shuffle, desc: 'Weighted random PMU dispatch' },
    { num: 7, label: 'Field Workflow', icon: MapPin, desc: 'Mobile audit form dispatched' },
    { num: 8, label: 'Geo-Tagged Report', icon: ClipboardCheck, desc: 'On-site evidence & report submitted' },
    { num: 9, label: 'Govern & Close', icon: CheckCircle2, desc: 'Compliance restored, loop complete' }
  ];

  // Timer while scenario is running
  useEffect(() => {
    let interval = null;
    if (currentStep > 0 && currentStep <= 9) {
      interval = setInterval(() => {
        setTimerSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [currentStep]);

  // Execute Step API
  const executeStep = async (stepNum) => {
    try {
      setLoading(true);
      const res = await api.runDemoStep(stepNum);
      setStepData(prev => ({ ...prev, [stepNum]: res }));
      setCurrentStep(stepNum);
      if (onRefreshData) onRefreshData();
    } catch (err) {
      alert(`Error executing Step ${stepNum}: ` + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleNextStep = () => {
    if (currentStep < 9) {
      executeStep(currentStep + 1);
    } else {
      setCurrentStep(10); // Finished
    }
  };

  // Auto-play loop
  useEffect(() => {
    let timeout = null;
    if (autoPlay && currentStep >= 1 && currentStep < 9 && !loading) {
      timeout = setTimeout(() => {
        executeStep(currentStep + 1);
      }, 2500);
    } else if (autoPlay && currentStep === 9) {
      setAutoPlay(false);
      setCurrentStep(10);
    }
    return () => clearTimeout(timeout);
  }, [autoPlay, currentStep, loading]);

  const handleStartDemo = () => {
    setTimerSeconds(0);
    executeStep(1);
  };

  const handleStartAutoPlay = () => {
    setTimerSeconds(0);
    setAutoPlay(true);
    executeStep(1);
  };

  const handleReset = async () => {
    try {
      setLoading(true);
      await api.resetDemo();
      setCurrentStep(0);
      setStepData({});
      setTimerSeconds(0);
      setAutoPlay(false);
      if (onRefreshData) onRefreshData();
    } catch (e) {
      alert('Error resetting demo: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex justify-center items-center p-4">
      <div className="bg-slate-900 text-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl border border-slate-700 relative overflow-hidden">
        
        {/* Decorative Background Aura */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-black shadow-lg">
              🎬
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">
                  2-Minute Live Governance Demo Scenario
                </h3>
                <span className="text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/40 px-2.5 py-0.5 rounded-full">
                  Executive Governance Simulation
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Target: <strong className="text-white">Aastha Drug De-Addiction & IRCA Centre (Lucknow, UP)</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {currentStep > 0 && (
              <div className="font-mono text-xs text-amber-400 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center space-x-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>{timerSeconds}s / 120s</span>
              </div>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* STEP PROGRESS BAR */}
        <div className="mb-6">
          <div className="grid grid-cols-9 gap-1 sm:gap-2">
            {scenarioSteps.map((s) => {
              const isPast = currentStep > s.num;
              const isCurrent = currentStep === s.num;
              return (
                <div key={s.num} className="text-center">
                  <div className={`h-2 rounded-full transition-all duration-300 ${
                    isPast ? 'bg-emerald-500' :
                    isCurrent ? 'bg-amber-400 shadow-md shadow-amber-400/50' :
                    'bg-slate-800'
                  }`} />
                  <div className={`text-[9px] font-bold mt-1 truncate hidden sm:block ${
                    isCurrent ? 'text-amber-300' : isPast ? 'text-emerald-400' : 'text-slate-500'
                  }`}>
                    {s.num}. {s.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* MAIN STAGE CONTENT */}
        {currentStep === 0 ? (
          /* Ready Screen */
          <div className="text-center py-8 px-4 bg-slate-950/60 rounded-2xl border border-slate-800/80 space-y-4">
            <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center text-3xl mx-auto">
              👁️
            </div>
            <div className="max-w-lg mx-auto">
              <h4 className="text-xl font-bold text-white">
                Demonstrate Full 9-Step Governance Loop in Under 2 Minutes
              </h4>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                This workflow shows how a sudden 70% attendance drop triggers AI Isolation Forest anomaly detection, automatically schedules an anti-collusion PMU team inspection, captures geo-tagged field verification, and restores compliance accountability.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <button
                onClick={handleStartAutoPlay}
                disabled={loading}
                className="w-full sm:w-auto bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black px-6 py-3 rounded-xl text-sm shadow-xl transition flex items-center justify-center space-x-2"
              >
                <PlayCircle className="w-4 h-4" />
                <span>⚡ Auto-Play Full 2-Min Demo</span>
              </button>
              <button
                onClick={handleStartDemo}
                disabled={loading}
                className="w-full sm:w-auto bg-slate-800 hover:bg-slate-700 text-white font-bold px-6 py-3 rounded-xl text-sm border border-slate-700 transition flex items-center justify-center space-x-2"
              >
                <span>Step-by-Step Interactive Demo ➔</span>
              </button>
            </div>
          </div>
        ) : currentStep <= 9 ? (
          /* Active Step View */
          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 font-black text-xs">
                  STEP {currentStep} OF 9
                </span>
                <h4 className="text-base font-extrabold text-white">
                  {scenarioSteps[currentStep - 1]?.label}
                </h4>
              </div>
              <span className="text-xs font-mono text-emerald-400 font-semibold">
                Status: {stepData[currentStep]?.status || 'Executing...'}
              </span>
            </div>

            {/* Step Explanation Text */}
            <div className="text-sm font-semibold text-amber-200">
              {stepData[currentStep]?.message || 'Processing governance action on server...'}
            </div>

            {/* Interactive Step Details Payload */}
            <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-xs font-mono text-slate-300 space-y-2">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Live State Updates in Database:
              </div>
              <pre className="text-[11px] leading-relaxed text-slate-300 overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(stepData[currentStep], null, 2)}
              </pre>
            </div>

            {/* Step Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              <button
                onClick={handleReset}
                disabled={loading}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Demo State</span>
              </button>

              <div className="flex items-center space-x-3">
                {autoPlay ? (
                  <span className="text-xs font-bold text-amber-400 animate-pulse flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Auto-advancing to next step...
                  </span>
                ) : (
                  <button
                    onClick={handleNextStep}
                    disabled={loading}
                    className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black px-5 py-2.5 rounded-xl text-xs sm:text-sm shadow-lg transition flex items-center space-x-2"
                  >
                    <span>{currentStep === 9 ? 'Complete Governance Loop 🏛️' : `Proceed to Step ${currentStep + 1} ➔`}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Completed Summary Screen */
          <div className="text-center py-8 px-4 bg-slate-950/60 rounded-2xl border border-emerald-500/40 space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center text-3xl mx-auto animate-bounce">
              🏛️
            </div>
            <div className="max-w-lg mx-auto">
              <h4 className="text-2xl font-black text-white">
                Full Governance Loop Successfully Proven!
              </h4>
              <p className="text-xs font-mono text-amber-300 mt-2 font-bold tracking-wider">
                MONITOR ➔ DETECT ➔ FLAG ➔ ASSIGN ➔ INSPECT ➔ VERIFY ➔ GOVERN
              </p>
              <div className="grid grid-cols-3 gap-3 my-4 text-xs font-mono">
                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                  <span className="text-slate-400 text-[10px]">Elapsed Time</span>
                  <div className="font-bold text-emerald-400 text-base">{timerSeconds} seconds</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                  <span className="text-slate-400 text-[10px]">Compliance</span>
                  <div className="font-bold text-white text-base">88.0% (Restored)</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                  <span className="text-slate-400 text-[10px]">Proxy Reduction</span>
                  <div className="font-bold text-amber-400 text-base">+1 Resolved</div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center space-x-3 pt-2">
              <button
                onClick={handleReset}
                className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs border border-slate-700 transition"
              >
                Reset & Run Again 🔄
              </button>
              <button
                onClick={() => {
                  onClose();
                  onNavigate('overview');
                }}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs shadow-lg transition"
              >
                Inspect Updated Dashboard ➔
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

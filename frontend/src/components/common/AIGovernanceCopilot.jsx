import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  Sparkles, 
  Send, 
  X, 
  Minimize2, 
  Maximize2, 
  ChevronRight, 
  AlertTriangle, 
  CheckCircle2, 
  Scale, 
  Video, 
  Fingerprint, 
  Shuffle, 
  MapPin, 
  Mic, 
  MicOff,
  CornerDownLeft,
  Layers,
  HelpCircle,
  Clock
} from 'lucide-react';
import { api } from '../../services/api';

export default function AIGovernanceCopilot({ 
  user, 
  currentTab, 
  onNavigate, 
  onOpenNotice 
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([
    {
      sender: 'copilot',
      text: `### 🤖 Welcome to DoSJE AI Governance Copilot!\n\nI am your central monitoring intelligence assistant for the **Ministry of Social Justice & Empowerment (DoSJE), Government of India**.\n\nI continuously synthesize telemetry from **75 welfare institutions**, **300 zone CCTV streams**, **3,200 biometric profiles**, and **15 Zonal PMU audit teams**.\n\nHow can I assist your vigilance review today?`,
      actions: [
        { label: "🚨 Show High-Risk Centers", action_type: "NAVIGATE", target_tab: "projects" },
        { label: "👤 Biometric Fraud Collisions", action_type: "NAVIGATE", target_tab: "biometrics" },
        { label: "📹 Inspect CCTV Discrepancies", action_type: "NAVIGATE", target_tab: "monitoring" }
      ],
      timestamp: 'Just now'
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [suggestedPrompts, setSuggestedPrompts] = useState([]);
  
  // Voice Recognition
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, loading, isOpen]);

  // Load suggested prompts for active role
  useEffect(() => {
    async function loadPrompts() {
      try {
        const res = await api.getCopilotSuggestedPrompts(user?.role || 'DoSJE Official');
        if (res && res.prompts) {
          setSuggestedPrompts(res.prompts);
        }
      } catch (e) {
        setSuggestedPrompts([
          "Which centers currently have the highest risk?",
          "Why is Aastha Rehab (Facility #1) flagged as High Risk?",
          "Explain the ArcFace Biometric Ghost Hunter engine",
          "Draft a formal Show-Cause Notice for Facility #1"
        ]);
      }
    }
    loadPrompts();
  }, [user]);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-IN';

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInputMessage(transcript);
          handleSendMessage(transcript);
        }
      };

      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false);

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleSpeech = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is supported in Google Chrome and Microsoft Edge.');
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleSendMessage = async (textToSend = null) => {
    const query = (textToSend || inputMessage).trim();
    if (!query || loading) return;

    const userMsg = {
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatHistory(prev => [...prev, userMsg]);
    setInputMessage('');
    setLoading(true);

    try {
      const res = await api.askCopilot(
        query,
        user?.role || 'DoSJE Official',
        currentTab
      );

      const copilotMsg = {
        sender: 'copilot',
        text: res.reply || 'Analysis complete.',
        actions: res.actions || [],
        timestamp: res.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatHistory(prev => [...prev, copilotMsg]);
    } catch (e) {
      setChatHistory(prev => [
        ...prev,
        {
          sender: 'copilot',
          text: `⚠️ **Connection Error**: Unable to query live AI backend. ${e.message}`,
          timestamp: 'Just now'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleActionClick = (action) => {
    if (action.action_type === 'NAVIGATE' && onNavigate && action.target_tab) {
      onNavigate(action.target_tab);
    } else if (action.action_type === 'GENERATE_NOTICE' && onOpenNotice) {
      onOpenNotice(action.target_id || 1);
    }
  };

  return (
    <div className="fixed bottom-16 right-4 md:bottom-6 md:right-6 z-40 print:hidden select-none">
      
      {/* Floating Trigger Button (when closed) */}
      {!isOpen && (
        <button
          onClick={() => {
            setIsOpen(true);
            setIsMinimized(false);
          }}
          className="group relative flex items-center space-x-2.5 sm:space-x-3 bg-gradient-to-r from-govnavy-900 via-indigo-950 to-govnavy-900 hover:from-govnavy-800 hover:to-indigo-900 text-white px-3.5 py-2.5 sm:px-5 sm:py-3.5 rounded-full shadow-2xl border border-indigo-400/40 hover:scale-105 transition duration-200"
        >
          <div className="relative">
            <span className="absolute -inset-1 rounded-full bg-emerald-400 opacity-75 blur-sm animate-pulse"></span>
            <div className="relative w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-bold">
              <Bot className="w-4 h-4 sm:w-5 sm:h-5 fill-slate-950 text-slate-950" />
            </div>
          </div>

          <div className="text-left pr-1">
            <div className="text-[11px] sm:text-xs font-black tracking-wide flex items-center gap-1 text-white">
              <span>Ask AI Copilot</span>
              <Sparkles className="w-3 h-3 text-amber-400" />
            </div>
            <div className="text-[9px] sm:text-[10px] text-slate-300 font-medium hidden sm:block">
              Governance Copilot Online
            </div>
          </div>
        </button>
      )}

      {/* Expanded Chat Drawer */}
      {isOpen && (
        <div 
          className={`bg-slate-900/95 backdrop-blur-xl border border-indigo-500/40 rounded-3xl shadow-2xl flex flex-col overflow-hidden transition-all duration-300 ${
            isMinimized 
              ? 'w-72 sm:w-80 h-16' 
              : 'w-[calc(100vw-2rem)] sm:w-[420px] md:w-[460px] h-[520px] max-h-[75vh] md:max-h-[85vh]'
          }`}
        >
          
          {/* Header */}
          <div className="bg-gradient-to-r from-govnavy-950 via-slate-900 to-govnavy-950 p-4 border-b border-slate-800 flex items-center justify-between text-white">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center font-bold shadow-md shadow-emerald-900/40">
                <Bot className="w-5 h-5 fill-slate-950" />
              </div>
              <div>
                <h3 className="font-black text-xs sm:text-sm text-white flex items-center gap-1.5">
                  <span>DoSJE AI Governance Copilot</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                </h3>
                <p className="text-[10px] text-slate-400">
                  Real-Time NLP Anomaly & Compliance Assistant
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-1 text-slate-400">
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="w-7 h-7 rounded-lg hover:bg-slate-800 hover:text-white flex items-center justify-center transition"
                title={isMinimized ? "Maximize" : "Minimize"}
              >
                {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="w-7 h-7 rounded-lg hover:bg-slate-800 hover:text-white flex items-center justify-center transition"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Chat Messages Body (Visible only when not minimized) */}
          {!isMinimized && (
            <>
              <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs">
                
                {/* Render chat history */}
                {chatHistory.map((item, index) => {
                  const isCopilot = item.sender === 'copilot';

                  return (
                    <div 
                      key={index} 
                      className={`flex flex-col ${isCopilot ? 'items-start' : 'items-end'}`}
                    >
                      <div 
                        className={`max-w-[88%] rounded-2xl p-3.5 leading-relaxed shadow-sm ${
                          isCopilot 
                            ? 'bg-slate-800/90 text-slate-200 border border-slate-700/80 rounded-tl-sm' 
                            : 'bg-gradient-to-r from-govnavy-700 to-indigo-700 text-white rounded-tr-sm'
                        }`}
                      >
                        {/* Message Content with basic Markdown formatting */}
                        <div className="space-y-2 text-xs">
                          {item.text.split('\n\n').map((para, pIdx) => {
                            if (para.startsWith('### ')) {
                              return <h4 key={pIdx} className="font-black text-sm text-amber-300 mt-1">{para.replace('### ', '')}</h4>;
                            }
                            if (para.startsWith('#### ')) {
                              return <h5 key={pIdx} className="font-bold text-xs text-indigo-300 mt-1">{para.replace('#### ', '')}</h5>;
                            }
                            if (para.startsWith('> ')) {
                              return (
                                <div key={pIdx} className="bg-amber-400/10 border-l-2 border-amber-400 p-2 rounded text-[11px] text-amber-200">
                                  {para.replace('> ', '')}
                                </div>
                              );
                            }
                            if (para.includes('\n- ')) {
                              const items = para.split('\n- ');
                              return (
                                <ul key={pIdx} className="space-y-1 my-1 pl-1">
                                  {items.map((it, iIdx) => (
                                    <li key={iIdx} className="flex items-start gap-1.5 text-[11px]">
                                      <span className="text-emerald-400 font-bold">•</span>
                                      <span>{it.replace(/^- /, '')}</span>
                                    </li>
                                  ))}
                                </ul>
                              );
                            }
                            return <p key={pIdx}>{para}</p>;
                          })}
                        </div>

                        {/* Action Chips */}
                        {item.actions && item.actions.length > 0 && (
                          <div className="mt-3 pt-2.5 border-t border-slate-700/60 flex flex-wrap gap-1.5">
                            {item.actions.map((act, aIdx) => (
                              <button
                                key={aIdx}
                                onClick={() => handleActionClick(act)}
                                className="px-2.5 py-1 bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-400/40 text-indigo-200 hover:text-white rounded-lg text-[11px] font-bold transition flex items-center gap-1 shadow-sm"
                              >
                                <span>{act.label}</span>
                                <ChevronRight className="w-3 h-3 text-indigo-300" />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <span className="text-[10px] text-slate-500 mt-1 px-1">
                        {item.timestamp}
                      </span>
                    </div>
                  );
                })}

                {/* Loading indicator */}
                {loading && (
                  <div className="flex items-center space-x-2 text-slate-400 bg-slate-800/60 p-3 rounded-2xl border border-slate-700 w-fit">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce"></div>
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.2s]"></div>
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.4s]"></div>
                    <span className="text-[11px] font-bold text-slate-300 pl-1">Synthesizing live telemetry...</span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Quick Prompt Suggestions */}
              {suggestedPrompts.length > 0 && (
                <div className="px-4 py-2 bg-slate-950/60 border-t border-slate-800/80 overflow-x-auto whitespace-nowrap scrollbar-none flex gap-1.5">
                  {suggestedPrompts.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(p)}
                      disabled={loading}
                      className="px-2.5 py-1 rounded-full bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-[11px] font-bold transition shrink-0"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}

              {/* Input Form */}
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="p-3 bg-slate-950 border-t border-slate-800 flex items-center space-x-2"
              >
                <button
                  type="button"
                  onClick={toggleSpeech}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition shrink-0 ${
                    isListening 
                      ? 'bg-rose-600 text-white animate-pulse' 
                      : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                  }`}
                  title={isListening ? "Listening..." : "Voice Input (Speech-to-Text)"}
                >
                  {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                </button>

                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder={isListening ? "Listening to your voice..." : "Ask DoSJE AI (e.g. 'Show high risk centers in UP')..."}
                  className="flex-1 bg-slate-900 text-white text-xs px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-indigo-500 placeholder-slate-500"
                />

                <button
                  type="submit"
                  disabled={loading || !inputMessage.trim()}
                  className="w-9 h-9 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 font-bold rounded-xl flex items-center justify-center transition shrink-0 shadow-md"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}

        </div>
      )}

    </div>
  );
}

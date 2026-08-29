import React, { useState, useEffect } from 'react';
import { 
  Link as LinkIcon, 
  ShieldCheck, 
  ShieldAlert, 
  CheckCircle2, 
  Lock, 
  Key, 
  Layers, 
  Hash, 
  Clock, 
  Search, 
  RefreshCw, 
  Cpu, 
  FileCheck,
  ChevronDown,
  ChevronUp,
  Sparkles
} from 'lucide-react';
import { api } from '../../services/api';

export default function BlockchainLedger() {
  const [chainData, setChainData] = useState({ chain_length: 0, is_valid: true, blocks: [] });
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState(null);
  const [expandedBlockIndex, setExpandedBlockIndex] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const loadChain = async () => {
    try {
      setLoading(true);
      const res = await api.getBlockchainChain();
      setChainData(res || { chain_length: 0, is_valid: true, blocks: [] });
    } catch (err) {
      console.error('Failed to load blockchain ledger:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChain();
  }, []);

  const handleVerifyIntegrity = async () => {
    try {
      setVerifying(true);
      const res = await api.verifyBlockchain();
      setVerifyResult(res);
      setTimeout(() => setVerifyResult(null), 6000);
    } catch (err) {
      alert('Verification error: ' + err.message);
    } finally {
      setVerifying(false);
    }
  };

  const toggleExpand = (idx) => {
    setExpandedBlockIndex(expandedBlockIndex === idx ? null : idx);
  };

  const filteredBlocks = chainData.blocks.filter(b => 
    b.facility_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.event_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.block_hash.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-govnavy-900 via-slate-900 to-govnavy-950 text-white rounded-2xl p-6 shadow-xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-bold flex items-center gap-1">
              <Lock className="w-3.5 h-3.5" />
              SHA-256 Merkle Chain
            </span>
            <span className="text-xs text-slate-400">Anti-Collusion Audit Trail</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black mt-1.5 text-white tracking-tight flex items-center gap-2">
            <span>Immutable Blockchain Audit Ledger</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-0.5 max-w-2xl">
            Every surprise assignment, video call verification, and field inspection is cryptographically sealed with previous hash linking to prevent tampering or backdating.
          </p>
        </div>

        {/* Verification Trigger Button */}
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <button
            onClick={handleVerifyIntegrity}
            disabled={verifying}
            className="flex-1 md:flex-none bg-emerald-600 hover:bg-emerald-500 text-white font-black px-4 py-3 rounded-xl text-xs sm:text-sm shadow-xl transition flex items-center justify-center space-x-2"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{verifying ? 'Validating Hashes...' : 'VERIFY BLOCKCHAIN INTEGRITY 🔒'}</span>
          </button>
        </div>
      </div>

      {/* Verification Status Alert */}
      {verifyResult && (
        <div className={`p-4 rounded-xl border flex items-center justify-between text-xs font-bold animate-fadeIn ${
          verifyResult.is_valid 
            ? 'bg-emerald-50 border-emerald-300 text-emerald-900' 
            : 'bg-rose-50 border-rose-300 text-rose-900'
        }`}>
          <div className="flex items-center space-x-2">
            {verifyResult.is_valid ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-rose-600 flex-shrink-0" />
            )}
            <span>
              {verifyResult.is_valid 
                ? 'Cryptographic Verification Passed: All SHA-256 Merkle block headers and previous hashes match 100% (Zero Tampering Detected).' 
                : `Tampering Detected at Block #${verifyResult.corrupted_block_index}: ${verifyResult.reason}`}
            </span>
          </div>
          <span className="font-mono text-[10px] bg-white px-2 py-1 rounded border">
            STAMP: GOV-IN-DOSJE-VERIFIED
          </span>
        </div>
      )}

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-card border border-slate-200">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Total Sealed Blocks</div>
          <div className="text-xl font-black text-govnavy-800 mt-1">{chainData.chain_length} Blocks</div>
          <div className="text-[10px] text-emerald-600 font-semibold mt-0.5">● Active Chain Growing</div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-card border border-slate-200">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Consensus Algorithm</div>
          <div className="text-xl font-black text-slate-800 mt-1">Proof-of-Authority</div>
          <div className="text-[10px] text-slate-500 font-medium mt-0.5">DoSJE National PMU Validator</div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-card border border-slate-200">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Hashing Standard</div>
          <div className="text-xl font-black text-slate-800 mt-1">SHA-256</div>
          <div className="text-[10px] text-slate-500 font-medium mt-0.5">256-Bit Cryptographic Digest</div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-card border border-slate-200">
          <div className="text-[10px] font-bold text-slate-400 uppercase">Chain Security Status</div>
          <div className="text-xl font-black text-emerald-600 mt-1">100% Tamper-Proof</div>
          <div className="text-[10px] text-emerald-600 font-semibold mt-0.5">Zero Collusion Exposure</div>
        </div>
      </div>

      {/* Blockchain Blocks List */}
      <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-200/80 space-y-4">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Layers className="w-5 h-5 text-govnavy-800" />
              Cryptographic Block Explorer
            </h3>
            <p className="text-xs text-slate-500">Live sequential audit trail of verified government actions</p>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by facility, event, or hash..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-govnavy-800"
            />
          </div>
        </div>

        {/* Blocks Feed */}
        <div className="space-y-4">
          {filteredBlocks.map((b, idx) => {
            const isExpanded = expandedBlockIndex === b.index;
            return (
              <div 
                key={b.index}
                className={`p-4 rounded-xl border transition ${
                  b.index === 0 
                    ? 'bg-slate-900 text-white border-slate-800' 
                    : 'bg-slate-50 border-slate-200 hover:border-govnavy-400'
                }`}
              >
                {/* Block Header Line */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="flex items-center space-x-2">
                    <span className={`px-2.5 py-0.5 rounded-lg font-black font-mono text-[11px] ${
                      b.index === 0 ? 'bg-amber-400 text-slate-950' : 'bg-govnavy-800 text-white'
                    }`}>
                      BLOCK #{b.index}
                    </span>

                    <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                      b.event_type.includes('INSPECTION') ? 'bg-blue-100 text-blue-800' :
                      b.event_type.includes('VC') ? 'bg-purple-100 text-purple-800' :
                      b.event_type.includes('ASSIGNMENT') ? 'bg-amber-100 text-amber-800' :
                      'bg-emerald-100 text-emerald-800'
                    }`}>
                      {b.event_type}
                    </span>

                    <span className="font-semibold text-slate-800 dark:text-white truncate max-w-[200px]">
                      {b.facility_name}
                    </span>
                  </div>

                  <div className="flex items-center space-x-3 text-slate-400 text-[11px]">
                    <span className="flex items-center gap-1 font-mono">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(b.timestamp).toLocaleString('en-IN')}
                    </span>

                    <button
                      onClick={() => toggleExpand(b.index)}
                      className="text-govnavy-800 hover:underline font-bold text-xs flex items-center gap-0.5"
                    >
                      <span>{isExpanded ? 'Hide Payload' : 'Inspect Block'}</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Hashes Summary */}
                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] font-mono">
                  <div className="p-2 rounded bg-white/80 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Hash className="w-3 h-3 text-govnavy-700" />
                      Block Hash:
                    </span>
                    <span className="text-slate-800 dark:text-emerald-400 font-bold truncate max-w-[220px]" title={b.block_hash}>
                      {b.block_hash.slice(0, 16)}...{b.block_hash.slice(-8)}
                    </span>
                  </div>

                  <div className="p-2 rounded bg-white/80 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-slate-400 flex items-center gap-1">
                      <LinkIcon className="w-3 h-3 text-slate-400" />
                      Previous Hash:
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 truncate max-w-[220px]" title={b.prev_hash}>
                      {b.prev_hash.slice(0, 16)}...{b.prev_hash.slice(-8)}
                    </span>
                  </div>
                </div>

                {/* Expanded Block Details Drawer */}
                {isExpanded && (
                  <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs space-y-3 animate-fadeIn">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <span className="text-slate-400 text-[10px]">Inspector / Validator:</span>
                        <div className="font-bold text-slate-800 dark:text-white">{b.inspector}</div>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px]">Validator Digital Seal:</span>
                        <div className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">{b.validator_seal}</div>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px]">Evidence Content Digest:</span>
                        <div className="font-mono text-slate-600 dark:text-slate-300 truncate">{b.evidence_hash.slice(0, 20)}...</div>
                      </div>
                    </div>

                    <div>
                      <span className="text-slate-400 text-[10px]">Raw Block Transaction Payload:</span>
                      <pre className="mt-1 p-2.5 rounded bg-slate-900 text-emerald-300 font-mono text-[10px] overflow-x-auto">
                        {JSON.stringify(b.details, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}

              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
}

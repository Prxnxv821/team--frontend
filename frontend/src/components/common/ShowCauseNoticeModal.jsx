import React, { useState, useEffect } from 'react';
import { 
  X, 
  Printer, 
  Download, 
  ShieldAlert, 
  FileText, 
  CheckCircle2, 
  AlertTriangle,
  Scale,
  Building2,
  Calendar,
  Lock
} from 'lucide-react';
import { api } from '../../services/api';

export default function ShowCauseNoticeModal({ isOpen, onClose, projectId = 1 }) {
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && projectId) {
      async function loadNotice() {
        try {
          setLoading(true);
          const res = await api.generateShowCauseNotice(projectId);
          if (res && res.notice_data) {
            setNotice(res.notice_data);
          }
        } catch (e) {
          console.error('Failed to load show-cause notice:', e);
        } finally {
          setLoading(false);
        }
      }
      loadNotice();
    }
  }, [isOpen, projectId]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto print:p-0 print:bg-white">
      <div className="bg-white rounded-3xl max-w-3xl w-full border border-slate-300 shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-150 print:border-none print:shadow-none">
        
        {/* Top Control Bar (Hidden when printing) */}
        <div className="bg-govnavy-900 text-white px-6 py-4 flex items-center justify-between print:hidden border-b border-govnavy-800">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-amber-400/20 border border-amber-400/40 text-amber-300 flex items-center justify-center font-bold">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-black text-sm text-white">Statutory Show-Cause Legal Order</h3>
              <p className="text-[11px] text-slate-300">DoSJE Vigilance & Monitoring Enforcement Wing</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl border border-slate-700 flex items-center gap-1.5 transition shadow"
            >
              <Printer className="w-3.5 h-3.5 text-amber-300" />
              <span>Print Notice</span>
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Official Government Notice Body */}
        {loading ? (
          <div className="py-20 text-center space-y-3">
            <div className="w-10 h-10 border-4 border-govnavy-800 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-slate-500 font-bold">Generating statutory legal notice & recording blockchain hash...</p>
          </div>
        ) : notice ? (
          <div className="p-8 sm:p-12 space-y-6 text-slate-800 font-serif leading-relaxed text-xs sm:text-sm bg-[#faf9f6]">
            
            {/* Government Emblem & Header */}
            <div className="text-center space-y-1.5 border-b-2 border-slate-800 pb-5">
              <div className="w-12 h-12 mx-auto rounded-full bg-slate-900 text-amber-400 flex items-center justify-center font-black text-lg border-2 border-amber-400 shadow-md">
                🏛️
              </div>
              <h1 className="font-black text-base sm:text-lg tracking-widest text-slate-950 uppercase font-sans">
                Government of India
              </h1>
              <h2 className="font-bold text-xs sm:text-sm text-slate-800 uppercase font-sans">
                Ministry of Social Justice & Empowerment
              </h2>
              <div className="text-[11px] text-slate-600 font-sans font-medium">
                Department of Social Justice & Empowerment (Vigilance Wing)<br />
                Shastri Bhawan, Dr. Rajendra Prasad Road, New Delhi – 110001
              </div>
            </div>

            {/* Reference Number & Date */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center text-xs font-mono border-b border-slate-300 pb-3 gap-2">
              <div>
                <strong>Ref. No:</strong> <span className="text-slate-900 font-bold">{notice.reference_number}</span>
              </div>
              <div>
                <strong>Date of Issue:</strong> {notice.issued_date}
              </div>
            </div>

            {/* Recipient Block */}
            <div className="space-y-1 font-sans text-xs bg-slate-100/80 p-4 rounded-xl border border-slate-200">
              <div className="font-bold text-slate-500 uppercase text-[10px] tracking-wider">To,</div>
              <div className="font-black text-slate-950 text-sm">{notice.recipient.contact_person || 'The Managing Trustee / Director'}</div>
              <div className="font-bold text-slate-800">{notice.recipient.facility_name}</div>
              <div className="text-slate-600">
                Scheme: <strong>{notice.recipient.scheme}</strong> ({notice.recipient.organization_type})
              </div>
              <div className="text-slate-600">
                District: {notice.recipient.district}, State: {notice.recipient.state} • Ph: {notice.recipient.contact_phone}
              </div>
            </div>

            {/* Subject Line */}
            <div className="bg-amber-100/60 p-3.5 rounded-xl border-l-4 border-amber-600 text-xs font-bold text-amber-950 font-sans">
              <strong>SUBJECT:</strong> STATUTORY SHOW-CAUSE NOTICE & PROVISIONAL GRANT-IN-AID SUSPENSION ORDER UNDER SECTION 14 OF CENTRAL SCHEME GUIDELINES.
            </div>

            {/* Opening Paragraph */}
            <p className="text-justify font-sans text-xs leading-relaxed text-slate-700">
              WHEREAS, automated telemetry from the <strong>DoSJE Smart Monitoring AI Suite</strong>, integrated with real-time zone CCTV headcount cross-verification and ArcFace 512-dimensional Biometric De-Duplication indexes, has identified critical non-compliance and unexplained beneficiary anomalies at your institution.
            </p>

            {/* Grounds of Breach */}
            <div className="space-y-2 font-sans">
              <div className="font-black text-xs text-slate-950 uppercase tracking-wide">
                I. Specific Grounds of Statutory Violation:
              </div>
              <div className="space-y-1.5 pl-2 text-xs text-slate-700">
                {notice.statutory_grounds?.map((g, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="font-bold text-rose-700">{i + 1}.</span>
                    <span>{g.replace(/^[0-9]+\.\s*/, '')}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Directives & Orders */}
            <div className="space-y-2 font-sans bg-rose-50/70 p-4 rounded-xl border border-rose-200">
              <div className="font-black text-xs text-rose-950 uppercase tracking-wide flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-700" />
                <span>II. Statutory Enforcement Directives:</span>
              </div>
              <div className="space-y-1.5 pl-2 text-xs text-rose-900">
                {notice.statutory_orders?.map((ord, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <strong className="font-mono text-rose-800">{String.fromCharCode(65 + i)}.</strong>
                    <span>{ord.replace(/^[A-Z]\.\s*/, '')}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 7-Day Deadline Warning */}
            <p className="text-justify font-sans text-xs text-slate-700">
              You are hereby directed to submit a comprehensive written explanation along with certified physical beneficiary registers, biometric punch logs, and video audit recordings within <strong>7 calendar days</strong> (by <strong>{notice.response_deadline}</strong>) to the undersigned authority. Failure to submit within the stipulated timeline will result in permanent blacklisting and legal recovery proceedings under the Revenue Recovery Act.
            </p>

            {/* Signatory Block */}
            <div className="pt-6 border-t border-slate-300 flex flex-col sm:flex-row justify-between items-end font-sans gap-4">
              <div className="text-[11px] text-slate-500 font-mono space-y-0.5">
                <div className="flex items-center gap-1 text-emerald-800 font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Digitally Signed & Blockchain Anchored</span>
                </div>
                <div>Hash: <span className="text-slate-700 font-bold">0x9F4C...B218</span></div>
                <div>Status: {notice.status}</div>
              </div>

              <div className="text-right space-y-0.5">
                <div className="w-32 h-10 ml-auto border-b border-dashed border-slate-400 flex items-center justify-center text-slate-400 italic text-[11px]">
                  [Digital Signature]
                </div>
                <div className="font-black text-xs text-slate-950">{notice.authorized_signatory.name}</div>
                <div className="text-[11px] text-slate-600">{notice.authorized_signatory.designation}</div>
                <div className="text-[10px] text-slate-500">{notice.authorized_signatory.authority}</div>
              </div>
            </div>

          </div>
        ) : null}

        {/* Footer actions */}
        <div className="bg-slate-100 px-6 py-4 border-t border-slate-300 flex justify-between items-center print:hidden">
          <span className="text-xs text-slate-500 font-sans">
            Formal Legal Document • Ministry of Social Justice & Empowerment
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-govnavy-900 text-white font-bold rounded-xl text-xs hover:bg-govnavy-800 transition"
          >
            Close Notice
          </button>
        </div>

      </div>
    </div>
  );
}

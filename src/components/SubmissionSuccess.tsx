import React, { useEffect, useState } from 'react';
import { useFormState } from '../context/FormContext';
import { useAccessibility } from '../context/AccessibilityContext';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Download,
  Printer,
  RotateCcw,
  FileText,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export const SubmissionSuccess: React.FC<{
  onStartNew: () => void;
  className?: string;
}> = ({ onStartNew, className = '' }) => {
  const { submissionReceipt } = useFormState();
  const { reduceMotion } = useAccessibility();
  const [showAuditTrail, setShowAuditTrail] = useState<boolean>(false);

  useEffect(() => {
    if (!reduceMotion) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#6366f1', '#06b6d4', '#10b981', '#f59e0b'],
        });
      } catch {
        // Ignore canvas confetti error if any
      }
    }
  }, [reduceMotion]);

  if (!submissionReceipt) {
    return (
      <div className="p-8 text-center bg-slate-900 rounded-3xl border border-slate-800">
        <p className="text-slate-400">No submission found.</p>
        <button
          type="button"
          onClick={onStartNew}
          className="mt-4 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold"
        >
          Start New Form
        </button>
      </div>
    );
  }

  const handleDownloadJSON = () => {
    const jsonStr = JSON.stringify(submissionReceipt, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${submissionReceipt.submissionId}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className={`w-full max-w-3xl mx-auto space-y-6 ${className}`}>
      {/* Celebration Header Card */}
      <div className="p-8 rounded-3xl bg-gradient-to-b from-indigo-950/80 via-slate-900 to-slate-900 border border-indigo-500/30 text-center space-y-4 shadow-2xl">
        <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto animate-bounce">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">
            Form Submitted
          </h1>
          <p className="text-base text-slate-300">
            Your Field Inspection Report has been successfully submitted.
          </p>
        </div>

        {/* Reference ID Pill */}
        <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-slate-950 border border-indigo-500/30 shadow-inner">
          <ShieldCheck className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Submission ID:</span>
          <span className="text-sm font-mono font-bold text-indigo-300">{submissionReceipt.submissionId}</span>
        </div>

        {/* Metadata summary grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-800/80 text-left">
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/60">
            <span className="text-[11px] text-slate-400 block">Submitted At</span>
            <span className="text-xs font-bold text-slate-200 block truncate">{submissionReceipt.timestamp}</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/60">
            <span className="text-[11px] text-slate-400 block">Completion</span>
            <span className="text-xs font-bold text-emerald-400 block">
              {submissionReceipt.completedFieldsCount} / {submissionReceipt.totalFieldsCount} Fields Mapped
            </span>
          </div>
          <div className="col-span-2 sm:col-span-1 p-3 rounded-xl bg-slate-950/60 border border-slate-800/60">
            <span className="text-[11px] text-slate-400 block">Status</span>
            <span className="text-xs font-bold text-cyan-400 block">Verified & Stored</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
          <button
            type="button"
            onClick={onStartNew}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold shadow-lg shadow-indigo-600/30 transition active:scale-95"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Start New Form</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadJSON}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold border border-slate-700 transition"
          >
            <Download className="w-4 h-4" />
            <span>Download JSON</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold border border-slate-700 transition"
          >
            <Printer className="w-4 h-4" />
            <span>Print Receipt</span>
          </button>
        </div>
      </div>

      {/* Voice Semantic Audit Trail Card */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-4">
        <button
          type="button"
          onClick={() => setShowAuditTrail(prev => !prev)}
          className="w-full flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="text-base font-bold text-slate-200">
                Voice Semantic Audit Trail
              </h3>
              <p className="text-xs text-slate-400">
                Inspect how spoken sentences mapped to structured fields
              </p>
            </div>
          </div>
          {showAuditTrail ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
        </button>

        {showAuditTrail && (
          <div className="space-y-3 pt-3 border-t border-slate-800">
            {submissionReceipt.auditTrail.map((item, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-indigo-300 block">{item.field}</span>
                  <span className="text-sm font-semibold text-slate-100">{item.value}</span>
                  {item.source && (
                    <span className="text-[11px] text-slate-400 block italic">
                      Spoken: "{item.source}"
                    </span>
                  )}
                  {item.interpretedFrom && (
                    <span className="text-[11px] text-amber-300 block">
                      {item.interpretedFrom}
                    </span>
                  )}
                </div>
                {item.confidence && (
                  <span className="self-start sm:self-auto text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                    {Math.round(item.confidence * 100)}% Match
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

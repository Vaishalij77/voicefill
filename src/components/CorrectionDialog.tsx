import React, { useState } from 'react';
import { useVoice } from '../context/VoiceContext';
import { useFormState } from '../context/FormContext';
import { formValidationService } from '../services/formValidationService';
import { Mic, X, Check, ArrowRight, Sparkles, Loader2 } from 'lucide-react';

export const CorrectionDialog: React.FC = () => {
  const {
    isCorrectionDialogOpen,
    setCorrectionDialogOpen,
    correctionTarget,
    setCorrectionTarget,
    processCustomTranscript,
    voiceState,
    startListening,
    stopListening,
  } = useVoice();

  const { formData, updateField } = useFormState();
  const [manualValue, setManualValue] = useState<string>('');
  const [isSuccessFlash, setIsSuccessFlash] = useState<boolean>(false);

  if (!isCorrectionDialogOpen || !correctionTarget) {
    return null;
  }

  const field = formData[correctionTarget];
  const fieldLabel = formValidationService.getFieldLabel(correctionTarget);
  const currentValue = field.value ?? '(Empty)';

  const handleApplySpoken = (transcriptText: string) => {
    const result = processCustomTranscript(transcriptText);

    if (result.entities.length > 0) {
      setIsSuccessFlash(true);
      setTimeout(() => {
        setIsSuccessFlash(false);
        setCorrectionDialogOpen(false);
        setCorrectionTarget(null);
      }, 1200);
    }
  };

  const handleManualSave = () => {
    if (manualValue.trim()) {
      updateField(correctionTarget, manualValue.trim(), {
        source: 'Manual entry',
        confidence: 1.0,
        confirmed: true,
      });
      setIsSuccessFlash(true);
      setTimeout(() => {
        setIsSuccessFlash(false);
        setCorrectionDialogOpen(false);
        setCorrectionTarget(null);
        setManualValue('');
      }, 800);
    }
  };

  const quickSeverityOptions = ['Low', 'Medium', 'High', 'Critical'];
  const isSeverityField = correctionTarget === 'severity';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="correction-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div className="w-full max-w-lg rounded-3xl bg-slate-900 border border-indigo-500/30 p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 id="correction-dialog-title" className="text-base font-bold text-slate-100">
                Voice Correction: {fieldLabel}
              </h3>
              <p className="text-xs text-slate-400">Speak naturally to update this field</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setCorrectionDialogOpen(false);
              setCorrectionTarget(null);
            }}
            aria-label="Close correction dialog"
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Current vs New Diff Box */}
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Current Value:</span>
            <span className="font-semibold text-slate-200 bg-slate-800 px-2.5 py-0.5 rounded-md">
              {currentValue}
            </span>
          </div>

          {isSuccessFlash && (
            <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-2 animate-in zoom-in-95">
              <Check className="w-4 h-4 text-emerald-400" />
              <span>{fieldLabel} successfully updated!</span>
            </div>
          )}
        </div>

        {/* Quick Voice Phrases */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Suggested speech:
          </span>
          <div className="flex flex-col gap-2">
            {isSeverityField ? (
              <div className="grid grid-cols-2 gap-2">
                {quickSeverityOptions.map(opt => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleApplySpoken(`Change the severity to ${opt.toLowerCase()}`)}
                    className="p-2.5 rounded-xl bg-slate-800/90 hover:bg-indigo-600 hover:text-white text-xs font-medium text-slate-200 border border-slate-700/80 transition flex items-center justify-between"
                  >
                    <span>"Change severity to {opt}"</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-60" />
                  </button>
                ))}
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleApplySpoken(`Update ${fieldLabel.toLowerCase()} to ...`)}
                  className="p-2.5 rounded-xl bg-slate-800/90 hover:bg-indigo-600 hover:text-white text-xs font-medium text-slate-200 border border-slate-700/80 transition text-left"
                >
                  "Change my {fieldLabel.toLowerCase()} to..."
                </button>
                <button
                  type="button"
                  onClick={() => handleApplySpoken(`Actually, my ${fieldLabel.toLowerCase()} is ...`)}
                  className="p-2.5 rounded-xl bg-slate-800/90 hover:bg-indigo-600 hover:text-white text-xs font-medium text-slate-200 border border-slate-700/80 transition text-left"
                >
                  "Actually, my {fieldLabel.toLowerCase()} is..."
                </button>
              </>
            )}
          </div>
        </div>

        {/* Live Mic Trigger inside Modal */}
        <div className="flex items-center justify-center p-3 bg-slate-950/60 rounded-2xl border border-slate-800/80">
          <button
            type="button"
            onClick={voiceState === 'listening' ? stopListening : startListening}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs shadow-lg transition active:scale-95 ${
              voiceState === 'listening'
                ? 'bg-cyan-500 text-slate-950 animate-pulse ring-2 ring-cyan-400'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
          >
            {voiceState === 'listening' ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Listening for correction... (Tap to stop)</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                <span>Tap Microphone to Speak Correction</span>
              </>
            )}
          </button>
        </div>

        {/* Manual Keyboard Fallback */}
        <div className="pt-2 border-t border-slate-800">
          <span className="text-xs text-slate-400 block mb-1.5">Or type manually:</span>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder={`Enter new ${fieldLabel.toLowerCase()}...`}
              value={manualValue}
              onChange={e => setManualValue(e.target.value)}
              className="flex-1 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="button"
              onClick={handleManualSave}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-xl text-xs font-semibold border border-slate-700 transition"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

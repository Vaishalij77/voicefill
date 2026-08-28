import React from 'react';
import { useVoice } from '../context/VoiceContext';
import { formValidationService } from '../services/formValidationService';
import { Check, Sparkles, X, ArrowRight } from 'lucide-react';

export const ExtractionResults: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { lastExtractedResult, applyLastResults, clearResults } = useVoice();

  if (!lastExtractedResult || lastExtractedResult.entities.length === 0) {
    return null;
  }

  const entities = lastExtractedResult.entities;
  const count = entities.length;
  const heading = count === 1 ? 'I found 1 piece of information' : `I found ${count} pieces of information`;

  return (
    <div
      className={`w-full rounded-2xl p-5 border border-indigo-500/30 bg-gradient-to-b from-indigo-950/70 to-slate-900/90 shadow-[0_0_30px_rgba(99,102,241,0.18)] backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200 ${className}`}
    >
      <div className="flex items-center justify-between pb-3 border-b border-indigo-500/20">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-base font-semibold text-slate-100">{heading}</h4>
            <p className="text-xs text-indigo-300">Semantic AI parsed your natural speech</p>
          </div>
        </div>
        <button
          type="button"
          onClick={clearResults}
          aria-label="Dismiss extraction results"
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 my-4">
        {entities.map((ent, idx) => (
          <div
            key={idx}
            className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/60"
          >
            <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 mt-0.5 shrink-0">
              <Check className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-medium text-slate-400">
                  {formValidationService.getFieldLabel(ent.field)}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono">
                  {Math.round(ent.confidence * 100)}% match
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-100 truncate mt-0.5">
                {ent.value}
              </p>
              {ent.interpretedFrom && (
                <p className="text-[11px] text-amber-300/90 italic mt-0.5">
                  {ent.interpretedFrom}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={clearResults}
          className="px-3.5 py-2 text-xs font-medium text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition"
        >
          Dismiss
        </button>
        <button
          type="button"
          onClick={applyLastResults}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg shadow-indigo-600/30 transition transform active:scale-95"
        >
          <span>Apply to Form</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

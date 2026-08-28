import React from 'react';
import { useVoice } from '../context/VoiceContext';
import { formValidationService } from '../services/formValidationService';
import { Bot, Sparkles, Mic, ArrowRight } from 'lucide-react';

const SUGGESTIONS = [
  'Change the severity to high',
  'Actually, my phone number is 202-555-0199',
  'Schedule a repair for next Monday',
  'Next page',
  'Read the form back to me',
  'Submit the form',
];

export const VoiceAssistant: React.FC<{ className?: string }> = ({ className = '' }) => {
  const {
    assistantMessage,
    assistantMode,
    setAssistantMode,
    processCustomTranscript,
    voiceState,
    toggleListening,
    guidedFieldKey,
  } = useVoice();

  const isGuided = assistantMode === 'guided';

  return (
    <div
      className={`rounded-2xl border border-slate-800 bg-slate-900/80 backdrop-blur-xl p-5 shadow-xl flex flex-col gap-4 ${className}`}
    >
      {/* Header with Mode Switcher */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
              <span>Voice Assistant</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </h3>
            <p className="text-[11px] text-slate-400">
              {isGuided ? 'Guided Step-by-Step' : 'Free Natural Speech'}
            </p>
          </div>
        </div>

        {/* Mode Toggle */}
        <div className="flex items-center p-1 bg-slate-950/80 rounded-xl border border-slate-800 text-xs">
          <button
            type="button"
            onClick={() => setAssistantMode('free_speech')}
            className={`px-2.5 py-1 rounded-lg font-medium transition ${
              !isGuided
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Free Speech
          </button>
          <button
            type="button"
            onClick={() => setAssistantMode('guided')}
            className={`px-2.5 py-1 rounded-lg font-medium transition ${
              isGuided
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Guided
          </button>
        </div>
      </div>

      {/* Assistant Dynamic Speech Bubble */}
      <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-500/20">
        <div className="flex items-start gap-3">
          <Sparkles className="w-4 h-4 text-cyan-400 mt-1 shrink-0" />
          <div className="flex-1">
            <p className="text-sm text-slate-200 leading-relaxed font-medium">
              {assistantMessage}
            </p>
            {isGuided && guidedFieldKey && (
              <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-indigo-500/20 text-indigo-300 text-xs font-mono">
                <span className="text-slate-400">Target Field:</span>
                <span className="font-bold">{formValidationService.getFieldLabel(guidedFieldKey)}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Suggested Voice Commands Chips */}
      <div>
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
          Try saying or tapping:
        </span>
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTIONS.map((suggestion, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => processCustomTranscript(suggestion)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-indigo-600 hover:text-white border border-slate-700/80 text-xs text-slate-300 transition group"
            >
              <Mic className="w-3 h-3 text-cyan-400 group-hover:text-white" />
              <span>"{suggestion}"</span>
            </button>
          ))}
        </div>
      </div>

      {/* Quick Status Bar */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs text-slate-400">
        <span>Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[10px] text-slate-200">Space</kbd> anytime to talk</span>
        <button
          type="button"
          onClick={toggleListening}
          className="text-indigo-400 hover:text-indigo-300 font-semibold inline-flex items-center gap-1"
        >
          <span>{voiceState === 'listening' ? 'Stop Listening' : 'Speak Now'}</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};

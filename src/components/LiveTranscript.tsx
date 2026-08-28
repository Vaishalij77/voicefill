import React from 'react';
import { useVoice } from '../context/VoiceContext';
import { MessageSquare, Sparkles } from 'lucide-react';

export const LiveTranscript: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { transcript, interimTranscript, voiceState } = useVoice();

  const displayText = interimTranscript || transcript;

  if (!displayText && voiceState === 'idle') {
    return null;
  }

  return (
    <div
      className={`relative w-full rounded-2xl p-4 transition-all duration-300 border backdrop-blur-lg ${
        voiceState === 'listening'
          ? 'bg-slate-900/90 border-cyan-500/40 shadow-[0_0_20px_rgba(6,182,212,0.15)]'
          : voiceState === 'processing'
          ? 'bg-slate-900/90 border-indigo-500/40 shadow-[0_0_20px_rgba(99,102,241,0.15)]'
          : 'bg-slate-900/70 border-slate-800'
      } ${className}`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {voiceState === 'listening' ? 'Live Speech Recognition' : 'Spoken Transcript'}
          </span>
        </div>
        {voiceState === 'processing' && (
          <span className="inline-flex items-center gap-1.5 text-xs text-indigo-400 font-medium">
            <Sparkles className="w-3.5 h-3.5 animate-spin" />
            Analyzing entities...
          </span>
        )}
      </div>

      <p className="text-base text-slate-100 font-normal leading-relaxed italic">
        {displayText ? (
          <>
            "{displayText}"
            {voiceState === 'listening' && (
              <span className="inline-block w-2 h-4 ml-1 bg-cyan-400 animate-pulse align-middle" />
            )}
          </>
        ) : (
          <span className="text-slate-500 not-italic">Listening for your speech...</span>
        )}
      </p>
    </div>
  );
};

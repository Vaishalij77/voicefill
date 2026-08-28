import React from 'react';
import { Mic, Loader2, Check } from 'lucide-react';
import { useVoice } from '../context/VoiceContext';
import { WaveformVisualizer } from './WaveformVisualizer';

interface VoiceButtonProps {
  size?: 'normal' | 'large' | 'compact';
  showWaveform?: boolean;
  className?: string;
}

export const VoiceButton: React.FC<VoiceButtonProps> = ({
  size = 'normal',
  showWaveform = true,
  className = '',
}) => {
  const { voiceState, toggleListening, lastExtractedResult, applyLastResults } = useVoice();

  const isListening = voiceState === 'listening';
  const isProcessing = voiceState === 'processing';
  const hasResults = voiceState === 'results' && lastExtractedResult && lastExtractedResult.entities.length > 0;

  const getButtonStyles = () => {
    if (isListening) {
      return 'bg-gradient-to-tr from-cyan-500 to-indigo-500 text-white shadow-[0_0_35px_rgba(6,182,212,0.6)] animate-pulse-ring ring-4 ring-cyan-400/40 scale-105';
    }
    if (isProcessing) {
      return 'bg-indigo-600 text-indigo-100 shadow-[0_0_25px_rgba(99,102,241,0.5)] ring-2 ring-indigo-400/50';
    }
    if (hasResults) {
      return 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_25px_rgba(16,185,129,0.5)] ring-2 ring-emerald-400/50';
    }
    return 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_0_25px_rgba(99,102,241,0.35)] hover:shadow-[0_0_35px_rgba(99,102,241,0.6)] hover:scale-102';
  };

  const getDimensions = () => {
    if (size === 'large') {
      return 'w-24 h-24 text-3xl';
    }
    if (size === 'compact') {
      return 'w-12 h-12 text-lg';
    }
    return 'w-20 h-20 text-2xl';
  };

  const getLabel = () => {
    if (isListening) return 'Listening... (Tap to stop)';
    if (isProcessing) return 'Understanding...';
    if (hasResults) return 'Applied to Form';
    return 'Tap to Speak';
  };

  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <div className="relative flex items-center justify-center">
        {/* Glow backdrop ring */}
        {isListening && (
          <div
            className="absolute inset-0 rounded-full bg-cyan-400/20 blur-xl animate-pulse"
            aria-hidden="true"
          />
        )}

        <button
          type="button"
          onClick={hasResults ? applyLastResults : toggleListening}
          aria-label={getLabel()}
          aria-pressed={isListening}
          className={`relative rounded-full flex items-center justify-center transition-all duration-300 active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-cyan-400 ${getDimensions()} ${getButtonStyles()}`}
        >
          {isProcessing ? (
            <Loader2 className="w-8 h-8 animate-spin" />
          ) : isListening ? (
            <Mic className="w-8 h-8 animate-bounce text-cyan-100" />
          ) : hasResults ? (
            <Check className="w-8 h-8 text-white" />
          ) : (
            <Mic className="w-8 h-8" />
          )}
        </button>
      </div>

      {/* Button Sub-Label & Status */}
      <div className="text-center">
        <span className="block text-sm font-semibold text-slate-200 tracking-wide">
          {getLabel()}
        </span>
        <span className="block text-xs text-slate-400 mt-0.5">
          {isListening ? 'Speak naturally in your microphone' : 'Shortcut: Space or Alt+V'}
        </span>
      </div>

      {/* Audio Waveform visualization */}
      {showWaveform && (
        <div className="w-full max-w-xs mt-1">
          <WaveformVisualizer isListening={isListening} />
        </div>
      )}
    </div>
  );
};

import React from 'react';
import type { VoiceState } from '../types/form';
import { Mic, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

interface VoiceStatusProps {
  state: VoiceState;
  className?: string;
}

export const VoiceStatus: React.FC<VoiceStatusProps> = ({ state, className = '' }) => {
  const getBadgeDetails = () => {
    switch (state) {
      case 'listening':
        return {
          icon: <span className="relative flex h-2.5 w-2.5 mr-1.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-500"></span></span>,
          text: 'Listening...',
          badgeClass: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30 shadow-[0_0_12px_rgba(6,182,212,0.2)]',
        };
      case 'processing':
        return {
          icon: <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin text-indigo-400" />,
          text: 'Understanding your response...',
          badgeClass: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30 shadow-[0_0_12px_rgba(99,102,241,0.2)]',
        };
      case 'results':
        return {
          icon: <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />,
          text: 'Extracted & Mapped',
          badgeClass: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
        };
      case 'error':
        return {
          icon: <AlertCircle className="w-3.5 h-3.5 mr-1.5 text-rose-400" />,
          text: 'Microphone Attention Needed',
          badgeClass: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
        };
      case 'unsupported':
        return {
          icon: <AlertCircle className="w-3.5 h-3.5 mr-1.5 text-amber-400" />,
          text: 'Browser Speech Unsupported',
          badgeClass: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
        };
      default:
        return {
          icon: <Mic className="w-3.5 h-3.5 mr-1.5 text-slate-400" />,
          text: 'Voice Ready',
          badgeClass: 'bg-slate-800/80 text-slate-300 border-slate-700',
        };
    }
  };

  const details = getBadgeDetails();

  return (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border backdrop-blur-md transition-all ${details.badgeClass} ${className}`}
    >
      {details.icon}
      <span>{details.text}</span>
    </div>
  );
};

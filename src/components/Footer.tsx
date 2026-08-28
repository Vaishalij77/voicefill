import React from 'react';
import { Mic } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';

export const Footer: React.FC<{ onNavigate: (route: string) => void }> = ({ onNavigate }) => {
  const { setAccessibilityModalOpen } = useAccessibility();

  return (
    <footer className="mt-auto border-t border-slate-800/80 bg-slate-950/60 backdrop-blur-md py-10 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <span className="text-base font-extrabold text-white">VoiceFill</span>
              <span className="text-xs text-slate-400 block -mt-0.5">Fill Forms. Just Speak.</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-slate-400">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="hover:text-slate-200 transition"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/form')}
              className="hover:text-slate-200 transition"
            >
              Inspection Form
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/demo')}
              className="hover:text-slate-200 transition text-amber-400"
            >
              2-Minute Demo
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/how-it-works')}
              className="hover:text-slate-200 transition"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => setAccessibilityModalOpen(true)}
              className="hover:text-cyan-400 transition"
            >
              Accessibility Options
            </button>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p className="flex items-center gap-1.5">
            <span>Built with WCAG 2.1 AA accessibility standards for voice-first productivity</span>
          </p>
          <p>
            Zero external API dependency • Client-side AI Semantic Extraction
          </p>
        </div>
      </div>
    </footer>
  );
};

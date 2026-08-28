import React from 'react';
import { useAccessibility } from '../context/AccessibilityContext';
import { Eye, Type, X, Keyboard } from 'lucide-react';
import type { TextSize } from '../types/form';

export const AccessibilityControls: React.FC = () => {
  const {
    textSize,
    setTextSize,
    highContrast,
    toggleHighContrast,
    reduceMotion,
    toggleReduceMotion,
    isAccessibilityModalOpen,
    setAccessibilityModalOpen,
  } = useAccessibility();

  if (!isAccessibilityModalOpen) {
    return null;
  }

  const sizes: { id: TextSize; label: string; scale: string }[] = [
    { id: 'normal', label: 'Default', scale: '100%' },
    { id: 'large', label: 'Large', scale: '115%' },
    { id: 'xlarge', label: 'Extra Large', scale: '130%' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="a11y-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div className="w-full max-w-lg rounded-3xl bg-slate-900 border border-indigo-500/30 p-6 shadow-2xl space-y-6">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <h3 id="a11y-modal-title" className="text-lg font-bold text-slate-100">
                Accessibility Preferences
              </h3>
              <p className="text-xs text-slate-400">Custom display and interaction settings</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAccessibilityModalOpen(false)}
            aria-label="Close accessibility modal"
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1. Text Scaling */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
            <Type className="w-4 h-4 text-indigo-400" />
            <span>Text Size Scale</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {sizes.map(s => (
              <button
                key={s.id}
                type="button"
                onClick={() => setTextSize(s.id)}
                className={`py-3 px-3 rounded-2xl text-center border font-bold text-xs transition ${
                  textSize === s.id
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/30 ring-2 ring-indigo-400/40'
                    : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <div className="text-sm">{s.label}</div>
                <div className="text-[10px] font-mono opacity-70 mt-0.5">{s.scale}</div>
              </button>
            ))}
          </div>
        </div>

        {/* 2. High Contrast Mode Toggle */}
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-sm font-semibold text-slate-200 block">High Contrast Mode</span>
            <span className="text-xs text-slate-400 block">
              Pure dark black with high-contrast borders and yellow accents
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={highContrast}
            onClick={toggleHighContrast}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              highContrast ? 'bg-indigo-600' : 'bg-slate-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                highContrast ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* 3. Reduce Motion Mode Toggle */}
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-sm font-semibold text-slate-200 block">Reduce Motion</span>
            <span className="text-xs text-slate-400 block">
              Disables soundwave animations, pulsing rings, and auto-scrolls
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={reduceMotion}
            onClick={toggleReduceMotion}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              reduceMotion ? 'bg-indigo-600' : 'bg-slate-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                reduceMotion ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* 4. Keyboard Shortcuts Guide */}
        <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800/80 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <Keyboard className="w-4 h-4 text-cyan-400" />
            <span>Voice & Keyboard Shortcuts</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
            <div className="flex items-center justify-between bg-slate-900 px-2.5 py-1.5 rounded-lg">
              <span>Toggle Voice Mic:</span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-[11px] font-mono text-slate-200">Space</kbd>
            </div>
            <div className="flex items-center justify-between bg-slate-900 px-2.5 py-1.5 rounded-lg">
              <span>Next Page:</span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-[11px] font-mono text-slate-200">Alt + N</kbd>
            </div>
            <div className="flex items-center justify-between bg-slate-900 px-2.5 py-1.5 rounded-lg">
              <span>Read Aloud:</span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-[11px] font-mono text-slate-200">Alt + R</kbd>
            </div>
            <div className="flex items-center justify-between bg-slate-900 px-2.5 py-1.5 rounded-lg">
              <span>Focus Field:</span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-[11px] font-mono text-slate-200">Tab</kbd>
            </div>
          </div>
        </div>

        {/* Done Button */}
        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={() => setAccessibilityModalOpen(false)}
            className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition active:scale-95"
          >
            Apply Settings
          </button>
        </div>
      </div>
    </div>
  );
};

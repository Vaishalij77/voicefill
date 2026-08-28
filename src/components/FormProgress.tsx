import React from 'react';
import { useFormState } from '../context/FormContext';
import { User, MapPin, AlertTriangle, CheckSquare } from 'lucide-react';

const STEPS = [
  { id: 1, label: 'Person Info', icon: User, description: 'Inspector & Contact' },
  { id: 2, label: 'Location & Type', icon: MapPin, description: 'Address & Date' },
  { id: 3, label: 'Findings', icon: AlertTriangle, description: 'Issues & Action' },
  { id: 4, label: 'Review & Submit', icon: CheckSquare, description: 'Read-back & Confirm' },
];

export const FormProgress: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { currentPage, setCurrentPage, completedFieldsCount, totalFieldsCount } = useFormState();

  const percentage = Math.round((completedFieldsCount / totalFieldsCount) * 100);

  return (
    <div className={`w-full bg-slate-900/90 border border-slate-800/80 rounded-2xl p-4 backdrop-blur-md ${className}`}>
      {/* Top status bar */}
      <div className="flex items-center justify-between mb-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-indigo-400 uppercase tracking-wider">
            {currentPage === 4 ? 'Final Step' : `Step ${currentPage} of 3`}
          </span>
          <span className="text-slate-500">•</span>
          <span className="text-slate-300 font-medium">
            {STEPS[currentPage - 1]?.label}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-medium">
            {completedFieldsCount} of {totalFieldsCount} fields filled
          </span>
          <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-semibold font-mono">
            {percentage}%
          </span>
        </div>
      </div>

      {/* Visual Progress Bar */}
      <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden mb-4">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-500 ease-out"
          style={{ width: `${Math.max(percentage, (currentPage / 4) * 100)}%` }}
        />
      </div>

      {/* Step Navigation Pill Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {STEPS.map(step => {
          const Icon = step.icon;
          const isActive = currentPage === step.id;
          const isPassed = currentPage > step.id;

          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setCurrentPage(step.id)}
              className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                isActive
                  ? 'bg-indigo-600/20 border-indigo-500/60 shadow-[0_0_15px_rgba(99,102,241,0.15)] text-indigo-200'
                  : isPassed
                  ? 'bg-slate-800/60 border-slate-700 text-slate-300 hover:bg-slate-800 hover:border-slate-600'
                  : 'bg-slate-900/40 border-slate-800/80 text-slate-500 hover:text-slate-300 hover:bg-slate-800/40'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isActive
                    ? 'bg-indigo-500 text-white'
                    : isPassed
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold truncate">{step.label}</p>
                <p className="text-[10px] text-slate-400 truncate hidden sm:block">{step.description}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

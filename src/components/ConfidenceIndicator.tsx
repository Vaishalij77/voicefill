import React from 'react';
import { Sparkles, HelpCircle, CheckCircle } from 'lucide-react';

interface ConfidenceIndicatorProps {
  confidence: number | null;
  interpretedFrom?: string;
  source?: string | null;
  onSelectOption?: (option: string) => void;
  disambiguationOptions?: string[];
  className?: string;
}

export const ConfidenceIndicator: React.FC<ConfidenceIndicatorProps> = ({
  confidence,
  interpretedFrom,
  source,
  onSelectOption,
  disambiguationOptions = [],
  className = '',
}) => {
  if (confidence === null || confidence === undefined) {
    return null;
  }

  const isHigh = confidence >= 0.9;
  const isInterpreted = !!interpretedFrom;
  const isLow = confidence < 0.75 && disambiguationOptions.length > 0;

  return (
    <div className={`flex flex-col gap-1 text-xs ${className}`}>
      <div className="flex items-center gap-1.5 flex-wrap">
        {isHigh && !isInterpreted && (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
            <CheckCircle className="w-3 h-3" />
            <span>High confidence ({Math.round(confidence * 100)}%)</span>
          </span>
        )}

        {isInterpreted && (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>{interpretedFrom}</span>
          </span>
        )}

        {source && (
          <span className="text-[11px] text-slate-400 truncate max-w-xs" title={`Extracted from: "${source}"`}>
            via: "{source.length > 28 ? source.slice(0, 28) + '...' : source}"
          </span>
        )}
      </div>

      {isLow && onSelectOption && (
        <div className="mt-1.5 p-2 rounded-lg bg-amber-950/40 border border-amber-500/30">
          <div className="flex items-center gap-1.5 text-amber-300 font-medium mb-1.5">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Did you mean one of these?</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {disambiguationOptions.map((opt, i) => (
              <button
                key={i}
                type="button"
                onClick={() => onSelectOption(opt)}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white border border-slate-700 text-xs transition"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

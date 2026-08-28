import React from 'react';
import type { FormFieldKey } from '../types/form';
import { useFormState } from '../context/FormContext';
import { useVoice } from '../context/VoiceContext';
import { ConfidenceIndicator } from './ConfidenceIndicator';
import { Mic, X } from 'lucide-react';

interface OptionItem {
  label: string;
  value: string;
}

interface FormFieldProps {
  fieldKey: FormFieldKey;
  label: string;
  type?: 'text' | 'tel' | 'email' | 'date' | 'select' | 'textarea';
  placeholder?: string;
  options?: OptionItem[] | string[];
  required?: boolean;
  helpText?: string;
  disambiguationOptions?: string[];
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  fieldKey,
  label,
  type = 'text',
  placeholder = '',
  options = [],
  required = false,
  helpText,
  disambiguationOptions = [],
  className = '',
}) => {
  const { formData, updateField, clearField, recentlyUpdatedFields } = useFormState();
  const { setCorrectionTarget, setCorrectionDialogOpen } = useVoice();

  const field = formData[fieldKey];
  const isRecentlyUpdated = recentlyUpdatedFields.has(fieldKey);
  const value = field.value ?? '';

  const handleOpenCorrection = () => {
    setCorrectionTarget(fieldKey);
    setCorrectionDialogOpen(true);
  };

  const normalizedOptions: OptionItem[] = options.map(opt =>
    typeof opt === 'string' ? { label: opt, value: opt } : opt
  );

  const inputBaseClasses = `w-full px-4 py-3 rounded-xl bg-slate-900/80 border text-slate-100 text-base placeholder:text-slate-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${
    isRecentlyUpdated
      ? 'border-indigo-400 ring-2 ring-indigo-400/40 bg-indigo-950/30'
      : field.value
      ? 'border-slate-700 bg-slate-900/60'
      : 'border-slate-800'
  }`;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {/* Label and Actions */}
      <div className="flex items-center justify-between">
        <label
          htmlFor={`field-${fieldKey}`}
          className="text-sm font-semibold text-slate-200 flex items-center gap-1"
        >
          <span>{label}</span>
          {required && <span className="text-rose-400 text-xs font-bold" aria-hidden="true">*</span>}
        </label>

        <div className="flex items-center gap-1.5">
          {field.value && (
            <button
              type="button"
              onClick={() => clearField(fieldKey)}
              aria-label={`Clear ${label}`}
              className="p-1 text-slate-400 hover:text-rose-400 rounded-md hover:bg-slate-800 transition"
              title="Clear field"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={handleOpenCorrection}
            aria-label={`Speak correction for ${label}`}
            className="inline-flex items-center gap-1 px-2 py-0.5 text-xs text-indigo-300 hover:text-indigo-200 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 rounded-md transition"
            title="Voice correct this field"
          >
            <Mic className="w-3 h-3 text-cyan-400" />
            <span className="text-[11px] font-medium">Voice Edit</span>
          </button>
        </div>
      </div>

      {/* Input Control */}
      <div className="relative">
        {type === 'select' ? (
          <select
            id={`field-${fieldKey}`}
            value={value}
            onChange={e => updateField(fieldKey, e.target.value)}
            aria-required={required}
            className={`${inputBaseClasses} appearance-none pr-10 cursor-pointer`}
          >
            <option value="" disabled>
              {placeholder || `Select ${label}...`}
            </option>
            {normalizedOptions.map(opt => (
              <option key={opt.value} value={opt.value} className="bg-slate-900 text-slate-100">
                {opt.label}
              </option>
            ))}
          </select>
        ) : type === 'textarea' ? (
          <textarea
            id={`field-${fieldKey}`}
            rows={3}
            value={value}
            onChange={e => updateField(fieldKey, e.target.value)}
            placeholder={placeholder}
            aria-required={required}
            className={`${inputBaseClasses} resize-y min-h-[85px]`}
          />
        ) : (
          <input
            id={`field-${fieldKey}`}
            type={type}
            value={value}
            onChange={e => updateField(fieldKey, e.target.value)}
            placeholder={placeholder}
            aria-required={required}
            className={inputBaseClasses}
          />
        )}
      </div>

      {/* Helper text or description */}
      {helpText && <p className="text-xs text-slate-400">{helpText}</p>}

      {/* Confidence & Speech Source Meta */}
      {field.value && (
        <ConfidenceIndicator
          confidence={field.confidence}
          interpretedFrom={field.interpretedFrom}
          source={field.source}
          disambiguationOptions={disambiguationOptions}
          onSelectOption={opt => updateField(fieldKey, opt)}
          className="mt-0.5"
        />
      )}
    </div>
  );
};

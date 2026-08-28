import React from 'react';
import type { FormFieldKey } from '../types/form';
import { formValidationService } from '../services/formValidationService';
import { useVoice } from '../context/VoiceContext';
import { AlertCircle, Mic } from 'lucide-react';

interface MissingFieldsProps {
  fields: FormFieldKey[];
  className?: string;
}

export const MissingFields: React.FC<MissingFieldsProps> = ({
  fields,
  className = '',
}) => {
  const { setCorrectionTarget, setCorrectionDialogOpen } = useVoice();

  if (fields.length === 0) {
    return null;
  }

  const handleSpeakField = (field: FormFieldKey) => {
    setCorrectionTarget(field);
    setCorrectionDialogOpen(true);
  };

  return (
    <div
      role="alert"
      className={`p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 shadow-lg ${className}`}
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-amber-400 mt-0.5 shrink-0" />
        <div className="flex-1">
          <h4 className="text-sm font-bold text-amber-200">
            {fields.length} required {fields.length === 1 ? 'field is' : 'fields are'} missing
          </h4>
          <p className="text-xs text-amber-300/80 mt-0.5">
            You can speak these details to continue:
          </p>

          <div className="flex flex-wrap gap-2 mt-3">
            {fields.map(fieldKey => (
              <div
                key={fieldKey}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-amber-500/30 text-xs font-semibold text-slate-100"
              >
                <span>{formValidationService.getFieldLabel(fieldKey)}</span>
                <button
                  type="button"
                  onClick={() => handleSpeakField(fieldKey)}
                  aria-label={`Speak ${formValidationService.getFieldLabel(fieldKey)}`}
                  className="p-1 rounded-md text-amber-400 hover:text-white hover:bg-amber-500/20 transition"
                  title="Speak this field"
                >
                  <Mic className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

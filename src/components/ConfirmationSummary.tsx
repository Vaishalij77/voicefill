import React, { useState } from 'react';
import { useFormState } from '../context/FormContext';
import { useVoice } from '../context/VoiceContext';
import { formValidationService } from '../services/formValidationService';
import { textToSpeechService } from '../services/textToSpeechService';
import type { ReadBackSentence } from '../services/textToSpeechService';
import {
  User,
  MapPin,
  AlertTriangle,
  Volume2,
  VolumeX,
  CheckCircle2,
  Edit3,
  Sparkles,
  AlertCircle,
} from 'lucide-react';

export const ConfirmationSummary: React.FC<{
  onConfirmSubmit: () => void;
  className?: string;
}> = ({ onConfirmSubmit, className = '' }) => {
  const { formData, setCurrentPage } = useFormState();
  const { setCorrectionTarget, setCorrectionDialogOpen } = useVoice();
  const [isPlayingReadBack, setIsPlayingReadBack] = useState<boolean>(false);
  const [activeSpeakingKey, setActiveSpeakingKey] = useState<string | null>(null);

  const missingFields = formValidationService.getMissingRequiredFields(formData);
  const isReadyToSubmit = missingFields.length === 0;

  const buildReadBackSentences = (): ReadBackSentence[] => {
    const sentences: ReadBackSentence[] = [];

    // Header
    sentences.push({
      key: 'intro',
      section: 'Intro',
      text: 'Here is your Field Inspection Report summary.',
    });

    // Person
    if (formData.fullName.value) {
      sentences.push({
        key: 'fullName',
        section: 'Person',
        text: `Inspector name is ${formData.fullName.value}.`,
      });
    }
    if (formData.phone.value) {
      sentences.push({
        key: 'phone',
        section: 'Person',
        text: `Contact phone number is ${formData.phone.value}.`,
      });
    }
    if (formData.organization.value) {
      sentences.push({
        key: 'organization',
        section: 'Person',
        text: `Representing ${formData.organization.value}.`,
      });
    }

    // Location
    if (formData.streetAddress.value) {
      sentences.push({
        key: 'streetAddress',
        section: 'Location',
        text: `Inspection location is ${formData.streetAddress.value}, ${formData.city.value || ''} ${formData.state.value || ''}.`,
      });
    }

    // Inspection
    if (formData.inspectionType.value) {
      sentences.push({
        key: 'inspectionType',
        section: 'Inspection',
        text: `Inspection type is ${formData.inspectionType.value} conducted on ${formData.inspectionDate.value || 'today'}.`,
      });
    }

    // Findings
    if (formData.findingType.value) {
      sentences.push({
        key: 'findingType',
        section: 'Findings',
        text: `Finding type is ${formData.findingType.value} with severity ${formData.severity.value || 'not specified'}.`,
      });
    }

    if (formData.description.value) {
      sentences.push({
        key: 'description',
        section: 'Notes',
        text: `Notes: ${formData.description.value}`,
      });
    }

    if (formData.recommendedAction.value) {
      sentences.push({
        key: 'recommendedAction',
        section: 'Action',
        text: `Recommended action is ${formData.recommendedAction.value}.`,
      });
    }

    sentences.push({
      key: 'outro',
      section: 'Outro',
      text: 'Please confirm and submit when you are ready.',
    });

    return sentences;
  };

  const handleReadAloud = () => {
    if (isPlayingReadBack) {
      textToSpeechService.stop();
      setIsPlayingReadBack(false);
      setActiveSpeakingKey(null);
    } else {
      const sentences = buildReadBackSentences();
      setIsPlayingReadBack(true);
      textToSpeechService.readForm(
        sentences,
        key => setActiveSpeakingKey(key),
        () => {
          setIsPlayingReadBack(false);
          setActiveSpeakingKey(null);
        }
      );
    }
  };

  const handleEditField = (fieldKey: any) => {
    setCorrectionTarget(fieldKey);
    setCorrectionDialogOpen(true);
  };

  return (
    <div className={`flex flex-col gap-6 ${className}`}>
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/20 shadow-2xl">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            Final Verification Step
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight">
            Review Your Form
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            I'll read this back to you before you submit. You can make corrections anytime.
          </p>
        </div>

        {/* Read Form Aloud Button */}
        <button
          type="button"
          onClick={handleReadAloud}
          className={`inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-2xl font-bold text-sm transition-all shadow-lg active:scale-95 ${
            isPlayingReadBack
              ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/30 animate-pulse'
              : 'bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30 shadow-cyan-500/10'
          }`}
        >
          {isPlayingReadBack ? (
            <>
              <VolumeX className="w-5 h-5" />
              <span>Stop Reading</span>
            </>
          ) : (
            <>
              <Volume2 className="w-5 h-5 text-cyan-400" />
              <span>Read Form Aloud</span>
            </>
          )}
        </button>
      </div>

      {/* Missing Fields Warning Banner (if any) */}
      {!isReadyToSubmit && (
        <div className="p-4 rounded-2xl bg-rose-950/50 border border-rose-500/40 text-rose-200 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-400 mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="font-bold text-rose-100">
              {missingFields.length} required {missingFields.length === 1 ? 'field is' : 'fields are'} missing
            </p>
            <p className="text-xs text-rose-300/90 mt-1">
              Please complete: {missingFields.map(f => formValidationService.getFieldLabel(f)).join(', ')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCurrentPage(1)}
            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition"
          >
            Fix Fields
          </button>
        </div>
      )}

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Section 1: Person Information */}
        <div
          className={`p-5 rounded-2xl border transition-all ${
            ['fullName', 'phone', 'organization'].includes(activeSpeakingKey || '')
              ? 'bg-indigo-950/60 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.2)]'
              : 'bg-slate-900/80 border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-indigo-400" />
              <h3 className="text-sm font-bold text-slate-200">Person Information</h3>
            </div>
            <button
              type="button"
              onClick={() => setCurrentPage(1)}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium inline-flex items-center gap-1"
            >
              <Edit3 className="w-3 h-3" />
              <span>Edit Page 1</span>
            </button>
          </div>

          <div className="space-y-3 mt-3.5 text-sm">
            <div>
              <span className="text-xs text-slate-400 block">Full Name</span>
              <p className="font-semibold text-slate-100">
                {formData.fullName.value || <span className="text-slate-600 italic">Not provided</span>}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-xs text-slate-400 block">Phone</span>
                <p className="font-semibold text-slate-100">
                  {formData.phone.value || <span className="text-slate-600 italic">Not provided</span>}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Email</span>
                <p className="font-semibold text-slate-100 truncate">
                  {formData.email.value || <span className="text-slate-600 italic">Not provided</span>}
                </p>
              </div>
            </div>
            <div>
              <span className="text-xs text-slate-400 block">Organization</span>
              <p className="font-semibold text-slate-100">
                {formData.organization.value || <span className="text-slate-600 italic">Not provided</span>}
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: Location & Inspection */}
        <div
          className={`p-5 rounded-2xl border transition-all ${
            ['streetAddress', 'city', 'state', 'inspectionType'].includes(activeSpeakingKey || '')
              ? 'bg-indigo-950/60 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.2)]'
              : 'bg-slate-900/80 border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-slate-200">Location & Inspection</h3>
            </div>
            <button
              type="button"
              onClick={() => setCurrentPage(2)}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium inline-flex items-center gap-1"
            >
              <Edit3 className="w-3 h-3" />
              <span>Edit Page 2</span>
            </button>
          </div>

          <div className="space-y-3 mt-3.5 text-sm">
            <div>
              <span className="text-xs text-slate-400 block">Street Address</span>
              <p className="font-semibold text-slate-100">
                {formData.streetAddress.value || <span className="text-slate-600 italic">Not provided</span>}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <span className="text-xs text-slate-400 block">City</span>
                <p className="font-semibold text-slate-100">
                  {formData.city.value || <span className="text-slate-600 italic">—</span>}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">State</span>
                <p className="font-semibold text-slate-100">
                  {formData.state.value || <span className="text-slate-600 italic">—</span>}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">ZIP</span>
                <p className="font-semibold text-slate-100">
                  {formData.zipCode.value || <span className="text-slate-600 italic">—</span>}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-xs text-slate-400 block">Inspection Type</span>
                <p className="font-semibold text-slate-100">
                  {formData.inspectionType.value || <span className="text-slate-600 italic">Property</span>}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Date</span>
                <p className="font-semibold text-slate-100">
                  {formData.inspectionDate.value || <span className="text-slate-600 italic">Today</span>}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Findings & Severity */}
        <div
          className={`md:col-span-2 p-5 rounded-2xl border transition-all ${
            ['findingType', 'severity', 'description', 'recommendedAction'].includes(activeSpeakingKey || '')
              ? 'bg-indigo-950/60 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.2)]'
              : 'bg-slate-900/80 border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-slate-200">Findings & Recommended Actions</h3>
            </div>
            <button
              type="button"
              onClick={() => setCurrentPage(3)}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium inline-flex items-center gap-1"
            >
              <Edit3 className="w-3 h-3" />
              <span>Edit Page 3</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3.5 text-sm">
            <div>
              <span className="text-xs text-slate-400 block">Finding Type</span>
              <p className="font-semibold text-slate-100 mt-0.5">
                {formData.findingType.value || <span className="text-slate-600 italic">None</span>}
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-400 block">Severity Level</span>
              <div className="flex items-center gap-2 mt-0.5">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    formData.severity.value === 'Critical'
                      ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      : formData.severity.value === 'High'
                      ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                      : formData.severity.value === 'Medium'
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  }`}
                >
                  {formData.severity.value || 'Not set'}
                </span>
                {formData.severity.interpretedFrom && (
                  <span className="text-[11px] text-amber-300 italic">
                    ({formData.severity.interpretedFrom})
                  </span>
                )}
              </div>
            </div>
            <div>
              <span className="text-xs text-slate-400 block">Recommended Action</span>
              <p className="font-semibold text-slate-100 mt-0.5">
                {formData.recommendedAction.value || <span className="text-slate-600 italic">None</span>}
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80">
            <span className="text-xs text-slate-400 block mb-1">Notes / Description</span>
            <p className="text-slate-200 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 leading-relaxed italic">
              {formData.description.value ? `"${formData.description.value}"` : <span className="text-slate-600">No notes provided.</span>}
            </p>
          </div>
        </div>
      </div>

      {/* Action Footer Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
        <button
          type="button"
          onClick={() => handleEditField('severity')}
          className="w-full sm:w-auto px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold border border-slate-700 transition"
        >
          Make a Voice Correction
        </button>

        <button
          type="button"
          disabled={!isReadyToSubmit}
          onClick={onConfirmSubmit}
          className={`w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-2xl font-bold text-base shadow-xl transition-all active:scale-95 ${
            isReadyToSubmit
              ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white shadow-indigo-600/30'
              : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
          }`}
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>Confirm & Submit</span>
        </button>
      </div>
    </div>
  );
};

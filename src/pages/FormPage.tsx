import React from 'react';
import { useFormState } from '../context/FormContext';
import { useVoice } from '../context/VoiceContext';
import { FormProgress } from '../components/FormProgress';
import { FormField } from '../components/FormField';
import { VoiceButton } from '../components/VoiceButton';
import { LiveTranscript } from '../components/LiveTranscript';
import { ExtractionResults } from '../components/ExtractionResults';
import { VoiceAssistant } from '../components/VoiceAssistant';
import { ConfirmationSummary } from '../components/ConfirmationSummary';
import { MissingFields } from '../components/MissingFields';
import { formValidationService } from '../services/formValidationService';
import { ArrowLeft, ArrowRight, CheckCircle2, Mic, AlertCircle } from 'lucide-react';

export const FormPage: React.FC<{ onNavigate: (route: string) => void }> = ({ onNavigate }) => {
  const {
    currentPage,
    nextPage,
    prevPage,
    setCurrentPage,
    formData,
    submitForm,
  } = useFormState();

  const { errorMessage, isPermissionDenied } = useVoice();

  const handleFinalSubmit = () => {
    const receipt = submitForm();
    if (receipt) {
      onNavigate('/submitted');
    }
  };

  const pageMissingRequired = formValidationService
    .getRequiredFieldsForPage(currentPage)
    .filter(k => !formData[k].value || !formData[k].value.trim());

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 mb-2">
            <Mic className="w-3.5 h-3.5 text-cyan-400" />
            <span>Voice-First Multi-Step Form</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Field Inspection Report
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Complete the entire form naturally by speaking. State persists across all steps.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/demo')}
            className="px-4 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold transition flex items-center gap-1.5"
          >
            <span>Run 2-Min Demo</span>
          </button>
        </div>
      </div>

      {/* Form Progress Stepper */}
      <FormProgress />

      {/* Permission Denied or Error Banner */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-sm flex items-start gap-3 shadow-lg">
          <AlertCircle className="w-5 h-5 text-rose-400 mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="font-bold text-rose-100">Microphone Notice</p>
            <p className="text-xs text-rose-300 mt-0.5">{errorMessage}</p>
            {isPermissionDenied && (
              <button
                type="button"
                onClick={() => onNavigate('/demo')}
                className="mt-2 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition"
              >
                Switch to Demo Mode
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Content Grid: Left Form Area + Right Voice Assistant Dock */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Form Container or Review Screen */}
        <div className="lg:col-span-8 space-y-6">
          {/* Live speech feedback and extracted entity cards */}
          <LiveTranscript />
          <ExtractionResults />

          {/* PAGE 1: Person Information */}
          {currentPage === 1 && (
            <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 space-y-6 shadow-xl backdrop-blur-xl">
              <div>
                <h2 className="text-xl font-bold text-slate-100">Person Information</h2>
                <p className="text-xs text-slate-400 mt-1">
                  Enter inspector identification and organization details.
                </p>
              </div>

              {pageMissingRequired.length > 0 && (
                <MissingFields fields={pageMissingRequired} />
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <FormField
                  fieldKey="fullName"
                  label="Full Name"
                  placeholder="e.g., Sarah Johnson"
                  required={true}
                  helpText="Inspector primary name"
                />

                <FormField
                  fieldKey="phone"
                  label="Phone Number"
                  type="tel"
                  placeholder="e.g., 202-555-0147"
                  required={true}
                  helpText="Direct contact phone number"
                />

                <FormField
                  fieldKey="email"
                  label="Email Address"
                  type="email"
                  placeholder="e.g., sarah.johnson@example.com"
                  helpText="Optional report receipt email"
                />

                <FormField
                  fieldKey="organization"
                  label="Organization"
                  placeholder="e.g., Community Housing Services"
                  helpText="Agency or employer name"
                />

                <FormField
                  fieldKey="role"
                  label="Role / Title"
                  placeholder="e.g., Lead Inspector"
                  className="md:col-span-2"
                />
              </div>

              {/* Navigation Footer */}
              <div className="flex items-center justify-between pt-6 border-t border-slate-800">
                <span className="text-xs text-slate-500">Step 1 of 3</span>
                <button
                  type="button"
                  onClick={nextPage}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold shadow-lg shadow-indigo-600/30 transition active:scale-95"
                >
                  <span>Continue to Location</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* PAGE 2: Location & Inspection */}
          {currentPage === 2 && (
            <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 space-y-6 shadow-xl backdrop-blur-xl">
              <div>
                <h2 className="text-xl font-bold text-slate-100">Location & Inspection</h2>
                <p className="text-xs text-slate-400 mt-1">
                  Property address and inspection categorization.
                </p>
              </div>

              {pageMissingRequired.length > 0 && (
                <MissingFields fields={pageMissingRequired} />
              )}

              <div className="space-y-5">
                <FormField
                  fieldKey="streetAddress"
                  label="Street Address"
                  placeholder="e.g., 1600 Pennsylvania Avenue"
                  required={true}
                  helpText="Physical building or site location"
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FormField
                    fieldKey="city"
                    label="City"
                    placeholder="e.g., Washington"
                    required={true}
                  />

                  <FormField
                    fieldKey="state"
                    label="State"
                    placeholder="e.g., DC"
                    required={true}
                  />

                  <FormField
                    fieldKey="zipCode"
                    label="ZIP Code"
                    placeholder="e.g., 20006"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    fieldKey="inspectionDate"
                    label="Inspection Date"
                    type="date"
                    helpText="Defaults to today"
                  />

                  <FormField
                    fieldKey="inspectionType"
                    label="Inspection Type"
                    type="select"
                    options={[
                      'Property Inspection',
                      'Safety Inspection',
                      'Equipment Inspection',
                      'Environmental Inspection',
                    ]}
                    placeholder="Select Inspection Type..."
                  />
                </div>
              </div>

              {/* Navigation Footer */}
              <div className="flex items-center justify-between pt-6 border-t border-slate-800">
                <button
                  type="button"
                  onClick={prevPage}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  onClick={nextPage}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold shadow-lg shadow-indigo-600/30 transition active:scale-95"
                >
                  <span>Continue to Findings</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* PAGE 3: Findings */}
          {currentPage === 3 && (
            <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 space-y-6 shadow-xl backdrop-blur-xl">
              <div>
                <h2 className="text-xl font-bold text-slate-100">Findings & Observations</h2>
                <p className="text-xs text-slate-400 mt-1">
                  Identify issues, severity classification, and corrective recommendations.
                </p>
              </div>

              {pageMissingRequired.length > 0 && (
                <MissingFields fields={pageMissingRequired} />
              )}

              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    fieldKey="findingType"
                    label="Finding Type"
                    type="select"
                    options={[
                      'No Issue',
                      'Water Damage',
                      'Structural Damage',
                      'Electrical Issue',
                      'Safety Hazard',
                      'Equipment Failure',
                      'Other',
                    ]}
                    required={true}
                    placeholder="Select Finding Type..."
                  />

                  <FormField
                    fieldKey="severity"
                    label="Finding Severity"
                    type="select"
                    options={['Low', 'Medium', 'High', 'Critical']}
                    required={true}
                    placeholder="Select Severity..."
                    disambiguationOptions={['Low', 'Medium', 'High', 'Critical']}
                  />
                </div>

                <FormField
                  fieldKey="description"
                  label="Description / Inspection Notes"
                  type="textarea"
                  placeholder="Describe your observations (e.g., Minor water damage was found in the basement)..."
                />

                <FormField
                  fieldKey="recommendedAction"
                  label="Recommended Action"
                  type="select"
                  options={[
                    'No Action Required',
                    'Monitor',
                    'Schedule Repair',
                    'Immediate Repair',
                    'Escalate',
                  ]}
                  placeholder="Select Recommended Action..."
                />

                <FormField
                  fieldKey="additionalComments"
                  label="Additional Comments / Next Steps"
                  type="textarea"
                  placeholder="Any additional remarks or follow-up timelines..."
                />
              </div>

              {/* Navigation Footer */}
              <div className="flex items-center justify-between pt-6 border-t border-slate-800">
                <button
                  type="button"
                  onClick={prevPage}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentPage(4)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white text-sm font-bold shadow-lg shadow-indigo-600/30 transition active:scale-95"
                >
                  <span>Review & Read Back</span>
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Review & Confirmation Screen */}
          {currentPage === 4 && (
            <ConfirmationSummary onConfirmSubmit={handleFinalSubmit} />
          )}
        </div>

        {/* Right Side: Voice Assistant & Microphone Control Deck */}
        <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          {/* Main Microphone Centerpiece */}
          <div className="p-6 rounded-3xl bg-gradient-to-b from-indigo-950/40 via-slate-900 to-slate-900 border border-indigo-500/25 shadow-xl text-center space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-300 block">
              Voice Input Center
            </span>
            <VoiceButton size="large" showWaveform={true} />
          </div>

          {/* Conversational Assistant Drawer */}
          <VoiceAssistant />
        </div>
      </div>
    </div>
  );
};

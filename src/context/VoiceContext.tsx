import React, { createContext, useContext, useEffect, useState } from 'react';
import type { AssistantMode, ExtractionResult, FormFieldKey, VoiceState } from '../types/form';
import { speechService } from '../services/speechService';
import { formExtractionService } from '../services/formExtractionService';
import { formValidationService } from '../services/formValidationService';
import { useFormState } from './FormContext';
import { useAccessibility } from './AccessibilityContext';

interface VoiceContextType {
  voiceState: VoiceState;
  transcript: string;
  interimTranscript: string;
  lastExtractedResult: ExtractionResult | null;
  assistantMode: AssistantMode;
  setAssistantMode: (mode: AssistantMode) => void;
  assistantMessage: string;
  setAssistantMessage: (msg: string) => void;
  guidedStepIndex: number;
  guidedFieldKey: FormFieldKey | null;
  errorMessage: string | null;
  isPermissionDenied: boolean;
  startListening: () => boolean;
  stopListening: () => void;
  toggleListening: () => void;
  processCustomTranscript: (text: string) => ExtractionResult;
  applyLastResults: () => void;
  clearResults: () => void;
  correctionTarget: FormFieldKey | null;
  setCorrectionTarget: (field: FormFieldKey | null) => void;
  isCorrectionDialogOpen: boolean;
  setCorrectionDialogOpen: (open: boolean) => void;
  triggerNextGuidedPrompt: () => void;
}

const GUIDED_FIELDS: { field: FormFieldKey; question: string; page: number }[] = [
  { field: 'fullName', question: "Let's complete your inspection report. What's your full name?", page: 1 },
  { field: 'phone', question: "Thanks! What's the best phone number to reach you?", page: 1 },
  { field: 'organization', question: 'What organization or agency are you representing?', page: 1 },
  { field: 'streetAddress', question: "What is the street address for today's inspection?", page: 2 },
  { field: 'city', question: 'Which city and state is this property located in?', page: 2 },
  { field: 'inspectionType', question: 'What type of inspection is this? (e.g. Safety, Property, Equipment)', page: 2 },
  { field: 'findingType', question: 'Did you find any issues? (e.g. Water Damage, Structural Damage, No Issue)', page: 3 },
  { field: 'severity', question: 'What is the severity level of this finding? (Low, Medium, High, Critical)', page: 3 },
  { field: 'recommendedAction', question: 'What is your recommended action? (e.g. Schedule Repair, Immediate Repair, Monitor)', page: 3 },
];

const VoiceContext = createContext<VoiceContextType | undefined>(undefined);

export const VoiceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [transcript, setTranscript] = useState<string>('');
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [lastExtractedResult, setLastExtractedResult] = useState<ExtractionResult | null>(null);
  const [assistantMode, setAssistantModeState] = useState<AssistantMode>('free_speech');
  const [assistantMessage, setAssistantMessage] = useState<string>(
    'Tap the microphone and speak naturally. I will extract all information into the form.'
  );
  const [guidedStepIndex, setGuidedStepIndex] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPermissionDenied, setIsPermissionDenied] = useState<boolean>(false);
  const [correctionTarget, setCorrectionTarget] = useState<FormFieldKey | null>(null);
  const [isCorrectionDialogOpen, setCorrectionDialogOpen] = useState<boolean>(false);

  const { applyExtractedEntities, updateField, nextPage, prevPage, setCurrentPage, submitForm } = useFormState();
  const { announce } = useAccessibility();

  const guidedFieldKey = assistantMode === 'guided' ? GUIDED_FIELDS[guidedStepIndex]?.field || null : null;

  // Sync guided assistant prompt
  useEffect(() => {
    if (assistantMode === 'guided') {
      const current = GUIDED_FIELDS[guidedStepIndex];
      if (current) {
        setAssistantMessage(current.question);
        setCurrentPage(current.page);
      } else {
        setAssistantMessage("You've completed all guided questions! Review the summary and submit when ready.");
        setCurrentPage(4); // Review
      }
    }
  }, [assistantMode, guidedStepIndex]);

  const setAssistantMode = (mode: AssistantMode) => {
    setAssistantModeState(mode);
    if (mode === 'guided') {
      setGuidedStepIndex(0);
      announce('Switched to Guided Voice Assistant Mode.');
    } else {
      setAssistantMessage('Free Speech Mode active. Talk normally or provide multiple details in one sentence.');
      announce('Switched to Free Speech Mode.');
    }
  };

  const triggerNextGuidedPrompt = () => {
    if (guidedStepIndex < GUIDED_FIELDS.length - 1) {
      setGuidedStepIndex(prev => prev + 1);
    } else {
      setAssistantMessage('All guided sections complete. Please review the form before submitting.');
      setCurrentPage(4);
    }
  };

  const processCustomTranscript = (text: string): ExtractionResult => {
    setVoiceState('processing');
    setTranscript(text);
    setInterimTranscript('');

    const result = formExtractionService.extract(text);
    setLastExtractedResult(result);

    // Handle Voice Navigation
    if (result.intent === 'navigation') {
      setVoiceState('idle');
      if (result.navigationTarget === 'next') {
        nextPage();
        setAssistantMessage('Moved to the next page.');
      } else if (result.navigationTarget === 'prev') {
        prevPage();
        setAssistantMessage('Moved back to the previous page.');
      } else if (result.navigationTarget === 'review') {
        setCurrentPage(4);
        setAssistantMessage('Moved to the Review & Confirmation page.');
      }
      return result;
    }

    if (result.intent === 'submit') {
      setVoiceState('idle');
      submitForm();
      return result;
    }

    // Handle Corrections
    if (result.intent === 'correction' && result.entities.length > 0) {
      const entity = result.entities[0];
      updateField(entity.field, entity.value, {
        source: entity.source,
        confidence: entity.confidence,
        interpretedFrom: entity.interpretedFrom,
        confirmed: true,
      });
      setVoiceState('idle');
      setAssistantMessage(`Updated ${formValidationService.getFieldLabel(entity.field)} to "${entity.value}".`);
      return result;
    }

    // Handle Entities Extraction
    if (result.entities.length > 0) {
      setVoiceState('results');
      applyExtractedEntities(result.entities);

      const count = result.entities.length;
      const countLabel = count === 1 ? '1 field' : `${count} fields`;
      setAssistantMessage(`I understood ${countLabel} from your speech and updated the form.`);

      if (assistantMode === 'guided') {
        setTimeout(() => {
          triggerNextGuidedPrompt();
          setVoiceState('idle');
        }, 1200);
      }
    } else {
      setVoiceState('idle');
      setAssistantMessage("I heard you, but couldn't detect specific form details. Try rephrasing or use Guided Mode.");
    }

    return result;
  };

  const startListening = (): boolean => {
    setErrorMessage(null);
    setIsPermissionDenied(false);
    setTranscript('');
    setInterimTranscript('');
    setLastExtractedResult(null);

    return speechService.startListening({
      onInterim: text => {
        setInterimTranscript(text);
      },
      onFinal: text => {
        setTranscript(text);
        processCustomTranscript(text);
      },
      onError: (err, isDenied) => {
        setErrorMessage(err);
        if (isDenied) {
          setIsPermissionDenied(true);
        }
        setVoiceState('error');
      },
      onStateChange: state => {
        setVoiceState(state);
      },
    });
  };

  const stopListening = () => {
    speechService.stopListening();
  };

  const toggleListening = () => {
    if (voiceState === 'listening') {
      stopListening();
    } else {
      startListening();
    }
  };

  const applyLastResults = () => {
    if (lastExtractedResult && lastExtractedResult.entities.length > 0) {
      applyExtractedEntities(lastExtractedResult.entities);
      setVoiceState('idle');
      setLastExtractedResult(null);
    }
  };

  const clearResults = () => {
    setLastExtractedResult(null);
    setVoiceState('idle');
  };

  // Keyboard shortcut listener (Space or Alt+V to toggle mic)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // If user is focused on an input or textarea, don't trigger space shortcut
      const target = e.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;

      if ((e.code === 'KeyV' && e.altKey) || (e.code === 'Space' && !isInput && e.target === document.body)) {
        e.preventDefault();
        toggleListening();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [voiceState]);

  return (
    <VoiceContext.Provider
      value={{
        voiceState,
        transcript,
        interimTranscript,
        lastExtractedResult,
        assistantMode,
        setAssistantMode,
        assistantMessage,
        setAssistantMessage,
        guidedStepIndex,
        guidedFieldKey,
        errorMessage,
        isPermissionDenied,
        startListening,
        stopListening,
        toggleListening,
        processCustomTranscript,
        applyLastResults,
        clearResults,
        correctionTarget,
        setCorrectionTarget,
        isCorrectionDialogOpen,
        setCorrectionDialogOpen,
        triggerNextGuidedPrompt,
      }}
    >
      {children}
    </VoiceContext.Provider>
  );
};

export const useVoice = (): VoiceContextType => {
  const context = useContext(VoiceContext);
  if (!context) {
    throw new Error('useVoice must be used within a VoiceProvider');
  }
  return context;
};

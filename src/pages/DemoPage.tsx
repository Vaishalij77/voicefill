import React, { useState, useEffect, useRef } from 'react';
import { useFormState } from '../context/FormContext';
import { useVoice } from '../context/VoiceContext';
import { FormProgress } from '../components/FormProgress';
import { FormField } from '../components/FormField';
import { ConfirmationSummary } from '../components/ConfirmationSummary';
import { textToSpeechService } from '../services/textToSpeechService';
import {
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  MessageSquare,
} from 'lucide-react';

const DEMO_SPEECH =
  "My name is Sarah Johnson. My phone number is 202-555-0147. I'm with Community Housing Services. I'm doing a property inspection today at 1600 Pennsylvania Avenue in Washington DC. I found minor water damage in the basement. The severity is medium and I recommend scheduling a repair.";

const CORRECTION_SPEECH = "Change the severity to high.";

export const DemoPage: React.FC<{ onNavigate: (route: string) => void }> = ({ onNavigate }) => {
  const {
    currentPage,
    setCurrentPage,
    resetForm,
    updateField,
    submitForm,
  } = useFormState();

  const { processCustomTranscript, setAssistantMessage } = useVoice();

  const [demoState, setDemoState] = useState<'idle' | 'running' | 'paused' | 'completed'>('idle');
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [typedTranscript, setTypedTranscript] = useState<string>('');
  const [speed, setSpeed] = useState<number>(1);
  const [simulatedMicActive, setSimulatedMicActive] = useState<boolean>(false);
  const [statusBanner, setStatusBanner] = useState<string>('Ready to launch simulated 2-minute voice inspection demo');

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const getDelay = (baseMs: number) => baseMs / speed;

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearTimer();
      textToSpeechService.stop();
    };
  }, []);

  const handleStartDemo = () => {
    resetForm();
    clearTimer();
    setDemoState('running');
    setCurrentStep(1);
    executeStep(1);
  };

  const handlePauseToggle = () => {
    if (demoState === 'running') {
      clearTimer();
      setDemoState('paused');
      setStatusBanner('Demo paused.');
    } else if (demoState === 'paused') {
      setDemoState('running');
      executeStep(currentStep);
    }
  };

  const handleResetDemo = () => {
    clearTimer();
    textToSpeechService.stop();
    resetForm();
    setDemoState('idle');
    setCurrentStep(0);
    setTypedTranscript('');
    setSimulatedMicActive(false);
    setStatusBanner('Demo reset. Press Launch Demo to start.');
  };

  const executeStep = (stepNumber: number) => {
    setCurrentStep(stepNumber);

    switch (stepNumber) {
      // Step 1: Activate Simulated Microphone
      case 1: {
        setStatusBanner('Step 1: Activating Simulated Voice Listener...');
        setSimulatedMicActive(true);
        setCurrentPage(1);
        setTypedTranscript('');

        timeoutRef.current = setTimeout(() => {
          executeStep(2);
        }, getDelay(1500));
        break;
      }

      // Step 2: Progressive Speech Typing Simulation
      case 2: {
        setStatusBanner('Step 2: Receiving natural speech stream from user...');
        let charIndex = 0;
        const totalChars = DEMO_SPEECH.length;
        const typingInterval = Math.max(15, 30 / speed);

        const typeNext = () => {
          if (charIndex < totalChars) {
            charIndex += 4;
            setTypedTranscript(DEMO_SPEECH.slice(0, charIndex));
            timeoutRef.current = setTimeout(typeNext, typingInterval);
          } else {
            setTypedTranscript(DEMO_SPEECH);
            timeoutRef.current = setTimeout(() => {
              executeStep(3);
            }, getDelay(800));
          }
        };
        typeNext();
        break;
      }

      // Step 3: AI Semantic Processing
      case 3: {
        setStatusBanner('Step 3: AI parsing natural transcript into structured fields...');
        setSimulatedMicActive(false);

        timeoutRef.current = setTimeout(() => {
          // Run extraction
          processCustomTranscript(DEMO_SPEECH);
          executeStep(4);
        }, getDelay(2000));
        break;
      }

      // Step 4: Show Extracted Entities Breakdown
      case 4: {
        setStatusBanner('Step 4: 11 Entities mapped with high confidence scores.');
        timeoutRef.current = setTimeout(() => {
          executeStep(5);
        }, getDelay(2500));
        break;
      }

      // Step 5: Highlight Page 1 Fields
      case 5: {
        setStatusBanner('Step 5: Person information auto-populated (Page 1)');
        setCurrentPage(1);
        timeoutRef.current = setTimeout(() => {
          executeStep(6);
        }, getDelay(2500));
        break;
      }

      // Step 6: Navigate to Page 2 (Location)
      case 6: {
        setStatusBanner('Step 6: Location & Date auto-populated (Page 2)');
        setCurrentPage(2);
        timeoutRef.current = setTimeout(() => {
          executeStep(7);
        }, getDelay(2500));
        break;
      }

      // Step 7: Navigate to Page 3 (Findings)
      case 7: {
        setStatusBanner('Step 7: Findings & Observations auto-populated (Page 3)');
        setCurrentPage(3);
        timeoutRef.current = setTimeout(() => {
          executeStep(8);
        }, getDelay(2800));
        break;
      }

      // Step 8: Demonstrate Voice Correction
      case 8: {
        setStatusBanner('Step 8: Simulating voice correction: "Change the severity to high"');
        setTypedTranscript(CORRECTION_SPEECH);
        setSimulatedMicActive(true);

        timeoutRef.current = setTimeout(() => {
          setSimulatedMicActive(false);
          updateField('severity', 'High', {
            source: 'Change the severity to high',
            confidence: 0.98,
            confirmed: true,
          });
          setAssistantMessage('Severity updated from Medium to High.');
          setStatusBanner('✓ Severity changed from Medium to High via voice correction!');

          timeoutRef.current = setTimeout(() => {
            executeStep(9);
          }, getDelay(2500));
        }, getDelay(2000));
        break;
      }

      // Step 9: Review & Confirmation Screen
      case 9: {
        setStatusBanner('Step 9: Navigating to Review & Confirmation summary');
        setCurrentPage(4);
        timeoutRef.current = setTimeout(() => {
          executeStep(10);
        }, getDelay(2500));
        break;
      }

      // Step 10: Simulated or Audio Read-Back
      case 10: {
        setStatusBanner('Step 10: Reading completed report summary aloud before submission');
        textToSpeechService.speak(
          'Here is your Field Inspection Report summary for 1600 Pennsylvania Avenue. Finding is Water Damage with High severity.',
          () => {}
        );

        timeoutRef.current = setTimeout(() => {
          executeStep(11);
        }, getDelay(3500));
        break;
      }

      // Step 11: Final Submission
      case 11: {
        setStatusBanner('Step 11: Form submitted! Generating reference ID & verified audit trail.');
        const receipt = submitForm();
        setDemoState('completed');

        timeoutRef.current = setTimeout(() => {
          if (receipt) {
            onNavigate('/submitted');
          }
        }, getDelay(2000));
        break;
      }

      default:
        break;
    }
  };

  const stepsList = [
    { num: 1, title: 'Mic Activation' },
    { num: 2, title: 'Natural Speech' },
    { num: 3, title: 'AI Extraction' },
    { num: 4, title: 'Review Entities' },
    { num: 5, title: 'Page 1 (Person)' },
    { num: 6, title: 'Page 2 (Location)' },
    { num: 7, title: 'Page 3 (Findings)' },
    { num: 8, title: 'Voice Correction' },
    { num: 9, title: 'Review Summary' },
    { num: 10, title: 'Voice Read-back' },
    { num: 11, title: 'Submission' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Demo Header */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-amber-950/50 via-slate-900 to-indigo-950/50 border border-amber-500/30 shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Interactive 2-Minute Voice Demo Showcase</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Watch VoiceFill Complete a Form in Real Time
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Experience the complete flow: Speech → Extraction → Multi-page mapping → Voice correction → Read-back → Submission.
            </p>
          </div>

          {/* Interactive Play Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {demoState === 'idle' && (
              <button
                type="button"
                onClick={handleStartDemo}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-slate-950 font-black text-sm shadow-xl shadow-amber-500/20 transition active:scale-95"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>▶ Launch 2-Minute Demo</span>
              </button>
            )}

            {demoState === 'running' && (
              <button
                type="button"
                onClick={handlePauseToggle}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-500 text-slate-950 font-bold text-xs shadow-lg transition"
              >
                <Pause className="w-4 h-4" />
                <span>Pause Demo</span>
              </button>
            )}

            {demoState === 'paused' && (
              <button
                type="button"
                onClick={handlePauseToggle}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-500 text-slate-950 font-bold text-xs shadow-lg transition"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Resume Demo</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
              title="Reset Demo"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            {/* Speed Selector */}
            <div className="flex items-center bg-slate-950 p-1 rounded-2xl border border-slate-800 text-xs">
              {[1, 1.5, 2].map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeed(s)}
                  className={`px-2.5 py-1.5 rounded-xl font-bold transition ${
                    speed === s ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Step Scrubber Timeline */}
        <div className="pt-2 border-t border-slate-800/80">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-semibold text-amber-300">
              Demo Pipeline Progress ({currentStep}/11)
            </span>
            <span className="font-mono text-slate-300">{statusBanner}</span>
          </div>
          <div className="grid grid-cols-6 sm:grid-cols-11 gap-1.5">
            {stepsList.map(step => {
              const isActive = currentStep === step.num;
              const isPassed = currentStep > step.num;
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => {
                    clearTimer();
                    setDemoState('running');
                    executeStep(step.num);
                  }}
                  className={`p-1.5 rounded-xl text-center border text-[10px] font-bold transition ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20'
                      : isPassed
                      ? 'bg-indigo-950/80 text-indigo-300 border-indigo-500/40'
                      : 'bg-slate-950 text-slate-600 border-slate-800'
                  }`}
                >
                  <span className="block font-mono">{step.num}</span>
                  <span className="truncate block mt-0.5">{step.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Teleprompter Transcript Simulator Card */}
      {typedTranscript && (
        <div className="p-5 rounded-3xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl backdrop-blur-xl space-y-2 animate-in fade-in">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-cyan-400" />
              <span className="font-bold text-slate-200">
                {simulatedMicActive ? 'Live Audio Stream Simulation' : 'Transcript Extracted'}
              </span>
            </div>
            {simulatedMicActive && (
              <span className="flex items-center gap-1.5 text-cyan-400 font-mono text-xs">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                Mic Listening...
              </span>
            )}
          </div>
          <p className="text-base text-slate-100 font-normal leading-relaxed italic bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
            "{typedTranscript}"
            {simulatedMicActive && (
              <span className="inline-block w-2 h-4 ml-1 bg-cyan-400 animate-pulse align-middle" />
            )}
          </p>
        </div>
      )}

      {/* Live Form View under Test */}
      <div className="space-y-6">
        <FormProgress />

        {currentPage === 1 && (
          <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 space-y-5">
            <h2 className="text-xl font-bold text-slate-100">Step 1: Person Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormField fieldKey="fullName" label="Full Name" placeholder="Sarah Johnson" />
              <FormField fieldKey="phone" label="Phone Number" placeholder="202-555-0147" />
              <FormField fieldKey="email" label="Email Address" placeholder="sarah@example.com" />
              <FormField fieldKey="organization" label="Organization" placeholder="Community Housing Services" />
              <FormField fieldKey="role" label="Role" placeholder="Inspector" className="md:col-span-2" />
            </div>
          </div>
        )}

        {currentPage === 2 && (
          <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 space-y-5">
            <h2 className="text-xl font-bold text-slate-100">Step 2: Location & Inspection</h2>
            <div className="space-y-4">
              <FormField fieldKey="streetAddress" label="Street Address" placeholder="1600 Pennsylvania Avenue" />
              <div className="grid grid-cols-3 gap-4">
                <FormField fieldKey="city" label="City" placeholder="Washington" />
                <FormField fieldKey="state" label="State" placeholder="DC" />
                <FormField fieldKey="zipCode" label="ZIP Code" placeholder="20006" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FormField fieldKey="inspectionDate" label="Inspection Date" type="date" />
                <FormField fieldKey="inspectionType" label="Inspection Type" type="select" options={['Property Inspection', 'Safety Inspection']} />
              </div>
            </div>
          </div>
        )}

        {currentPage === 3 && (
          <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 space-y-5">
            <h2 className="text-xl font-bold text-slate-100">Step 3: Findings & Severity</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField fieldKey="findingType" label="Finding Type" type="select" options={['Water Damage', 'Structural Damage']} />
                <FormField fieldKey="severity" label="Finding Severity" type="select" options={['Low', 'Medium', 'High', 'Critical']} />
              </div>
              <FormField fieldKey="description" label="Notes / Description" type="textarea" />
              <FormField fieldKey="recommendedAction" label="Recommended Action" type="select" options={['Schedule Repair', 'Immediate Repair', 'Monitor']} />
            </div>
          </div>
        )}

        {currentPage === 4 && (
          <ConfirmationSummary onConfirmSubmit={() => onNavigate('/submitted')} />
        )}
      </div>
    </div>
  );
};

import React from 'react';
import {
  Mic,
  Brain,
  FileCheck2,
  CheckCircle,
  Play,
  ArrowRight,
  Accessibility,
  HeartHandshake,
  HardHat,
  Stethoscope,
  Sparkles,
  Zap,
} from 'lucide-react';
import { VoiceButton } from '../components/VoiceButton';
import { LiveTranscript } from '../components/LiveTranscript';
import { ExtractionResults } from '../components/ExtractionResults';
import { useVoice } from '../context/VoiceContext';

export const LandingPage: React.FC<{ onNavigate: (route: string) => void }> = ({ onNavigate }) => {
  const { processCustomTranscript } = useVoice();

  const samplePrompts = [
    "I'm Sarah Johnson, phone 202-555-0147 with Community Housing. Doing a property inspection at 1600 Pennsylvania Ave in Washington DC.",
    "Found minor water damage in basement, severity is medium, recommend scheduling a repair.",
  ];

  return (
    <div className="flex flex-col gap-20 pb-20 overflow-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative pt-12 md:pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full text-center">
        {/* Background glow orb */}
        <div
          aria-hidden="true"
          className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 md:w-[600px] h-96 md:h-[600px] bg-indigo-600/20 rounded-full blur-3xl pointer-events-none -z-10"
        />

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-bold mb-6">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>Next-Gen Voice-First Accessibility Technology</span>
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-white tracking-tight max-w-4xl mx-auto leading-tight">
          Fill Forms. <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-cyan-300 to-indigo-300">Just Speak.</span>
        </h1>

        <p className="mt-6 text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed font-normal">
          VoiceFill turns natural speech into structured multi-page forms — making long inspection, medical, and survey reports faster, easier, and truly accessible.
        </p>

        {/* Hero CTAs */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/form')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-base shadow-xl shadow-indigo-600/30 transition transform hover:-translate-y-0.5 active:scale-95"
          >
            <Mic className="w-5 h-5 text-cyan-200" />
            <span>Start Voice Form</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/demo')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 hover:text-white font-bold text-base border border-slate-700/80 shadow-lg transition active:scale-95"
          >
            <Play className="w-4 h-4 text-amber-400 fill-current" />
            <span>Try 2-Minute Demo</span>
          </button>
        </div>

        {/* 2. LIVE INTERACTIVE VOICE TRIAL HERO WIDGET */}
        <div className="mt-14 max-w-3xl mx-auto rounded-3xl p-6 sm:p-8 bg-slate-900/90 border border-indigo-500/30 shadow-2xl backdrop-blur-2xl text-left space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-3 h-3 rounded-full bg-cyan-400 animate-pulse" />
              <h2 className="text-sm sm:text-base font-bold text-slate-100">
                Interactive Voice Sandbox — Test Natural Extraction Now
              </h2>
            </div>
            <span className="text-xs font-mono text-cyan-400 bg-cyan-950/60 px-2.5 py-0.5 rounded-full border border-cyan-800">
              Web Speech Ready
            </span>
          </div>

          <div className="flex flex-col items-center justify-center py-4">
            <VoiceButton size="large" showWaveform={true} />
          </div>

          <LiveTranscript />
          <ExtractionResults />

          {/* Quick Trial Prompts */}
          <div className="pt-2">
            <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Or click to test a sample sentence:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {samplePrompts.map((prompt, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => processCustomTranscript(prompt)}
                  className="p-3 rounded-xl bg-slate-950/60 hover:bg-indigo-900/40 border border-slate-800 hover:border-indigo-500/40 text-left text-xs text-slate-300 transition group"
                >
                  <span className="font-semibold text-indigo-300 block mb-1">
                    Sample {i + 1}:
                  </span>
                  <span className="italic">"{prompt}"</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. VISUAL PROCESS WORKFLOW */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            The Conversational Form Pipeline
          </h2>
          <p className="text-sm text-slate-400 mt-2">
            Speak → Understand → Map → Validate → Confirm → Submit
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              step: '1',
              title: 'Natural Speech',
              description: 'Talk normally without robotic commands or field-by-field prompts.',
              icon: Mic,
              color: 'text-cyan-400',
              bg: 'bg-cyan-500/10 border-cyan-500/20',
            },
            {
              step: '2',
              title: 'AI Understanding',
              description: 'Deterministic semantic engine extracts dates, names, phones, and findings.',
              icon: Brain,
              color: 'text-indigo-400',
              bg: 'bg-indigo-500/10 border-indigo-500/20',
            },
            {
              step: '3',
              title: 'Structured Mapping',
              description: 'Directly populates multi-page form fields with confidence metrics.',
              icon: FileCheck2,
              color: 'text-amber-400',
              bg: 'bg-amber-500/10 border-amber-500/20',
            },
            {
              step: '4',
              title: 'Voice Read-back',
              description: 'Reads completed summary aloud and lets you make conversational edits.',
              icon: CheckCircle,
              color: 'text-emerald-400',
              bg: 'bg-emerald-500/10 border-emerald-500/20',
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 relative flex flex-col justify-between hover:border-slate-700 transition"
              >
                <div>
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 border ${item.bg}`}>
                    <Icon className={`w-6 h-6 ${item.color}`} />
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-mono font-bold text-slate-500">
                      STEP {item.step}
                    </span>
                    <h3 className="text-base font-bold text-slate-100">{item.title}</h3>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. FEATURE CARDS */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-100">Speak Naturally</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Talk normally instead of filling fields one by one. VoiceFill handles continuous narrative sentences, spoken punctuation, and multi-field statements seamlessly.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-cyan-600/20 text-cyan-400 flex items-center justify-center">
              <Brain className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-100">AI Field Mapping</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Automatically understands complex entities — addresses, severity ratings, dates, and organizations — placing every detail into its exact target field with confidence tags.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center">
              <CheckCircle className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-100">Confirm Before Submit</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              VoiceFill reads the completed form back to you aloud before anything is submitted. Say <span className="text-indigo-300 font-semibold">"Change severity to High"</span> to edit on the fly.
            </p>
          </div>
        </div>
      </section>

      {/* 5. ACCESSIBILITY & INCLUSION AUDIENCE SECTION */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-indigo-950/60 via-slate-900 to-slate-950 border border-indigo-500/20 shadow-2xl space-y-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-300 text-xs font-bold mb-3 border border-cyan-500/20">
              <Accessibility className="w-3.5 h-3.5" />
              <span>Universal Usability & Inclusion</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Built for Everyone, Everywhere
            </h2>
            <p className="text-sm sm:text-base text-slate-300 mt-2">
              VoiceFill eliminates the physical barrier of typing on small keyboards or navigating crowded multi-step forms.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                title: 'Motor & Typing Difficulties',
                description: 'Complete comprehensive reports without tiring repetitive keystrokes.',
                icon: Accessibility,
              },
              {
                title: 'Field & Property Inspectors',
                description: 'Document findings hands-free while walking job sites and conducting audits.',
                icon: HardHat,
              },
              {
                title: 'Healthcare & Clinical Staff',
                description: 'Record patient observations and bedside surveys directly by speaking.',
                icon: Stethoscope,
              },
              {
                title: 'Mobile Workers on the Go',
                description: 'Avoid squinting and typing on mobile phone keyboards under direct sunlight.',
                icon: Mic,
              },
              {
                title: 'Survey Workers & Volunteers',
                description: 'Speed up community data collection by up to 5x with instant speech extraction.',
                icon: HeartHandshake,
              },
              {
                title: 'Complex Multi-Page Forms',
                description: 'Turn 15-minute tedious forms into effortless 2-minute voice conversations.',
                icon: FileCheck2,
              },
            ].map((persona, i) => {
              const Icon = persona.icon;
              return (
                <div key={i} className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-indigo-600/20 text-indigo-400 shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-100">{persona.title}</h3>
                    <p className="text-xs text-slate-400 mt-1">{persona.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. BOTTOM BANNER CTA */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full text-center space-y-6">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
          Experience the Future of Form Filling
        </h2>
        <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto">
          No external API keys required. Try our 2-minute guided simulation or start speaking your own inspection report right away.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/form')}
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 transition active:scale-95"
          >
            Open Field Inspection Report
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/demo')}
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-200 font-semibold text-sm border border-slate-700 transition active:scale-95"
          >
            Launch 2-Minute Interactive Demo
          </button>
        </div>
      </section>
    </div>
  );
};

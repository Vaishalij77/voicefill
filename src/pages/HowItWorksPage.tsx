import React from 'react';
import {
  Mic,
  Brain,
  Layers,
  Sparkles,
  Shield,
  Code2,
  Cpu,
  Lock,
} from 'lucide-react';

export const HowItWorksPage: React.FC<{ onNavigate: (route: string) => void }> = ({ onNavigate }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Top Banner */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
          <Brain className="w-3.5 h-3.5 text-cyan-400" />
          <span>System Architecture & Conversational Intelligence</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
          How VoiceFill Works
        </h1>
        <p className="text-base text-slate-300 leading-relaxed">
          Explore how VoiceFill transforms unscripted spoken paragraphs into verified, accessible multi-page form submissions without requiring external cloud API keys.
        </p>
      </div>

      {/* Pipeline Breakdown Steps */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-slate-100">
          The 6-Stage Semantic Pipeline
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              num: '01',
              title: 'Speech Ingestion',
              tech: 'Web Speech API / Audio Stream',
              desc: 'Continuous real-time speech capture with interim hypothesis streaming, noise resilience, and permission fallback.',
              icon: Mic,
              color: 'text-cyan-400',
            },
            {
              num: '02',
              title: 'Semantic Extraction',
              tech: 'Deterministic NLP Engine',
              desc: 'Identifies entities (names, phone numbers, addresses, dates, findings, severity) from free-form spoken paragraphs.',
              icon: Brain,
              color: 'text-indigo-400',
            },
            {
              num: '03',
              title: 'Structured Mapping',
              tech: 'Centralized Form State',
              desc: 'Maps parsed entities to normalized schema keys, storing original spoken source strings and confidence scores.',
              icon: Layers,
              color: 'text-amber-400',
            },
            {
              num: '04',
              title: 'Contextual Corrections',
              tech: 'Delta Resolution Engine',
              desc: 'Understands conversational overrides like "Actually, my phone is..." and updates existing fields without duplicates.',
              icon: Sparkles,
              color: 'text-emerald-400',
            },
            {
              num: '05',
              title: 'Voice Read-back',
              tech: 'SpeechSynthesis Queue',
              desc: 'Sequentially speaks form summary sentences with synchronized visual highlighting on the review screen.',
              icon: Cpu,
              color: 'text-purple-400',
            },
            {
              num: '06',
              title: 'Verified Submission',
              tech: 'Audit Receipt Generator',
              desc: 'Validates all required fields, creates unique submission IDs, and exports JSON audit trails for compliance.',
              icon: Shield,
              color: 'text-rose-400',
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col justify-between space-y-4 hover:border-indigo-500/40 transition"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-xs font-bold text-slate-500">{item.num}</span>
                    <Icon className={`w-5 h-5 ${item.color}`} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-100">{item.title}</h3>
                  <span className="text-[11px] font-mono text-indigo-300 block mb-2">{item.tech}</span>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Code Architecture & Future Cloud Extensibility */}
      <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
            <Code2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-100">
              Clean Service Layer Architecture
            </h3>
            <p className="text-xs text-slate-400">
              Modular interfaces built for seamless plug-and-play LLM/STT cloud integrations
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed">
          VoiceFill is designed with strict separation of concerns. The UI components communicate exclusively with TypeScript service abstractions (<code className="text-cyan-300 bg-slate-950 px-1.5 py-0.5 rounded">speechService</code>, <code className="text-cyan-300 bg-slate-950 px-1.5 py-0.5 rounded">formExtractionService</code>, <code className="text-cyan-300 bg-slate-950 px-1.5 py-0.5 rounded">textToSpeechService</code>).
        </p>

        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300 space-y-2 overflow-x-auto">
          <div className="text-slate-500">// Service Interface Contract</div>
          <div><span className="text-indigo-400">interface</span> <span className="text-yellow-300">FormExtractionService</span> &#123;</div>
          <div className="pl-4"><span className="text-cyan-300">extract</span>(transcript: <span className="text-indigo-300">string</span>): <span className="text-yellow-300">ExtractionResult</span>;</div>
          <div>&#125;</div>
        </div>
      </div>

      {/* Privacy & Zero External API Dependency Callout */}
      <div className="p-8 rounded-3xl bg-gradient-to-br from-indigo-950/60 via-slate-900 to-slate-950 border border-cyan-500/20 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider">
            <Lock className="w-4 h-4" />
            <span>Privacy-First & Zero Latency</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            100% Client-Side In-Browser Execution
          </h3>
          <p className="text-xs sm:text-sm text-slate-300">
            No audio or personal data is sent to external proprietary AI servers in this prototype. Processing is instantaneous, private, and fully operable offline in supported browsers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('/form')}
          className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 transition whitespace-nowrap active:scale-95"
        >
          Try Field Inspection Report
        </button>
      </div>
    </div>
  );
};

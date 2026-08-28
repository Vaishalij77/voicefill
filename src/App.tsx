import React, { useState, useEffect } from 'react';
import { AccessibilityProvider } from './context/AccessibilityContext';
import { FormProvider } from './context/FormContext';
import { VoiceProvider, useVoice } from './context/VoiceContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AccessibilityControls } from './components/AccessibilityControls';
import { CorrectionDialog } from './components/CorrectionDialog';
import { LandingPage } from './pages/LandingPage';
import { FormPage } from './pages/FormPage';
import { DemoPage } from './pages/DemoPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { SubmittedPage } from './pages/SubmittedPage';
import { Mic } from 'lucide-react';

const AppContent: React.FC = () => {
  const [currentRoute, setCurrentRoute] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.replace('#', '');
      if (['/', '/form', '/demo', '/how-it-works', '/submitted'].includes(hash)) {
        return hash;
      }
    }
    return '/';
  });

  const { voiceState, toggleListening } = useVoice();

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (['/', '/form', '/demo', '/how-it-works', '/submitted'].includes(hash)) {
        setCurrentRoute(hash);
      } else {
        setCurrentRoute('/');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = (route: string) => {
    window.location.hash = route;
    setCurrentRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation */}
      <Navbar currentRoute={currentRoute} onNavigate={navigate} />

      {/* Main Page Body */}
      <main id="main-content" className="flex-1">
        {currentRoute === '/' && <LandingPage onNavigate={navigate} />}
        {currentRoute === '/form' && <FormPage onNavigate={navigate} />}
        {currentRoute === '/demo' && <DemoPage onNavigate={navigate} />}
        {currentRoute === '/how-it-works' && <HowItWorksPage onNavigate={navigate} />}
        {currentRoute === '/submitted' && <SubmittedPage onNavigate={navigate} />}
      </main>

      {/* Global Modals & Dialogs */}
      <AccessibilityControls />
      <CorrectionDialog />

      {/* Mobile Sticky Floating Microphone Dock (shown on form pages) */}
      {currentRoute === '/form' && (
        <aside
          aria-label="Mobile Voice Controls"
          className="md:hidden fixed bottom-5 right-5 z-40"
        >
          <button
            type="button"
            onClick={toggleListening}
            aria-label={voiceState === 'listening' ? 'Stop Voice Input' : 'Start Voice Input'}
            className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-2xl transition-all duration-300 active:scale-90 ${
              voiceState === 'listening'
                ? 'bg-cyan-500 ring-4 ring-cyan-400/40 animate-pulse'
                : 'bg-indigo-600 hover:bg-indigo-500'
            }`}
          >
            <Mic className="w-6 h-6" />
          </button>
        </aside>
      )}

      {/* Footer */}
      <Footer onNavigate={navigate} />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AccessibilityProvider>
      <FormProvider>
        <VoiceProvider>
          <AppContent />
        </VoiceProvider>
      </FormProvider>
    </AccessibilityProvider>
  );
};

export default App;

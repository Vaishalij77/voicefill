import React, { createContext, useContext, useEffect, useState } from 'react';
import type { TextSize } from '../types/form';

interface AccessibilityContextType {
  textSize: TextSize;
  setTextSize: (size: TextSize) => void;
  highContrast: boolean;
  setHighContrast: (enabled: boolean) => void;
  toggleHighContrast: () => void;
  reduceMotion: boolean;
  setReduceMotion: (enabled: boolean) => void;
  toggleReduceMotion: () => void;
  announcement: string;
  announce: (message: string, politeness?: 'polite' | 'assertive') => void;
  isAccessibilityModalOpen: boolean;
  setAccessibilityModalOpen: (open: boolean) => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [textSize, setTextSizeState] = useState<TextSize>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('vf_text_size') as TextSize) || 'normal';
    }
    return 'normal';
  });

  const [highContrast, setHighContrastState] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('vf_high_contrast') === 'true';
    }
    return false;
  });

  const [reduceMotion, setReduceMotionState] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('vf_reduce_motion');
      if (stored !== null) return stored === 'true';
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  const [announcement, setAnnouncement] = useState<string>('');
  const [politeness, setPoliteness] = useState<'polite' | 'assertive'>('polite');
  const [isAccessibilityModalOpen, setAccessibilityModalOpen] = useState<boolean>(false);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-text-size', textSize);
    localStorage.setItem('vf_text_size', textSize);
  }, [textSize]);

  useEffect(() => {
    const root = document.documentElement;
    if (highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
    localStorage.setItem('vf_high_contrast', String(highContrast));
  }, [highContrast]);

  useEffect(() => {
    const root = document.documentElement;
    if (reduceMotion) {
      root.classList.add('reduce-motion');
    } else {
      root.classList.remove('reduce-motion');
    }
    localStorage.setItem('vf_reduce_motion', String(reduceMotion));
  }, [reduceMotion]);

  const setTextSize = (size: TextSize) => {
    setTextSizeState(size);
    announce(`Text size changed to ${size}`);
  };

  const setHighContrast = (enabled: boolean) => {
    setHighContrastState(enabled);
    announce(`High contrast mode ${enabled ? 'enabled' : 'disabled'}`);
  };

  const toggleHighContrast = () => {
    setHighContrastState(prev => {
      const next = !prev;
      announce(`High contrast mode ${next ? 'enabled' : 'disabled'}`);
      return next;
    });
  };

  const setReduceMotion = (enabled: boolean) => {
    setReduceMotionState(enabled);
    announce(`Reduce motion ${enabled ? 'enabled' : 'disabled'}`);
  };

  const toggleReduceMotion = () => {
    setReduceMotionState(prev => {
      const next = !prev;
      announce(`Reduce motion ${next ? 'enabled' : 'disabled'}`);
      return next;
    });
  };

  const announce = (message: string, mode: 'polite' | 'assertive' = 'polite') => {
    setPoliteness(mode);
    setAnnouncement(message);
  };

  return (
    <AccessibilityContext.Provider
      value={{
        textSize,
        setTextSize,
        highContrast,
        setHighContrast,
        toggleHighContrast,
        reduceMotion,
        setReduceMotion,
        toggleReduceMotion,
        announcement,
        announce,
        isAccessibilityModalOpen,
        setAccessibilityModalOpen,
      }}
    >
      {children}
      {/* Screen Reader ARIA Live Region */}
      <div
        aria-live={politeness}
        aria-atomic="true"
        className="sr-only"
        style={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          padding: 0,
          margin: '-1px',
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
          border: 0,
        }}
      >
        {announcement}
      </div>
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = (): AccessibilityContextType => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
};

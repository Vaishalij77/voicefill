import type { VoiceState } from '../types/form';

// Type definitions for browser SpeechRecognition
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

interface ISpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: () => void;
  onend: () => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  onresult: (event: SpeechRecognitionEvent) => void;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => ISpeechRecognition;
    webkitSpeechRecognition?: new () => ISpeechRecognition;
  }
}

export interface SpeechCallbacks {
  onInterim?: (transcript: string) => void;
  onFinal?: (transcript: string) => void;
  onError?: (errorMessage: string, isPermissionDenied?: boolean) => void;
  onStateChange?: (state: VoiceState) => void;
}

class SpeechService {
  private recognition: ISpeechRecognition | null = null;
  private isListeningState = false;
  private currentCallbacks: SpeechCallbacks | null = null;
  private interimAccumulator = '';
  private finalAccumulator = '';

  constructor() {
    this.initRecognition();
  }

  public isSupported(): boolean {
    return typeof window !== 'undefined' && (!!window.SpeechRecognition || !!window.webkitSpeechRecognition);
  }

  private initRecognition() {
    if (!this.isSupported()) return;

    try {
      const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognitionClass) {
        this.recognition = new SpeechRecognitionClass();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';

        this.recognition.onstart = () => {
          this.isListeningState = true;
          this.currentCallbacks?.onStateChange?.('listening');
        };

        this.recognition.onend = () => {
          const wasListening = this.isListeningState;
          this.isListeningState = false;
          if (wasListening && this.finalAccumulator.trim()) {
            this.currentCallbacks?.onFinal?.(this.finalAccumulator.trim());
          }
          this.currentCallbacks?.onStateChange?.('idle');
        };

        this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
          this.isListeningState = false;
          this.currentCallbacks?.onStateChange?.('error');

          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            this.currentCallbacks?.onError?.(
              'Microphone access was denied. Please allow microphone permission in your browser or use Demo Mode.',
              true
            );
          } else if (event.error === 'no-speech') {
            this.currentCallbacks?.onError?.("I didn't catch that. Please speak clearly or try again.");
          } else if (event.error === 'audio-capture') {
            this.currentCallbacks?.onError?.('No microphone was detected. Please verify your audio input device.');
          } else {
            this.currentCallbacks?.onError?.(`Speech recognition error: ${event.error}`);
          }
        };

        this.recognition.onresult = (event: SpeechRecognitionEvent) => {
          let interimTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i];
            const transcript = result[0].transcript;
            if (result.isFinal) {
              this.finalAccumulator += (this.finalAccumulator ? ' ' : '') + transcript;
            } else {
              interimTranscript += transcript;
            }
          }

          this.interimAccumulator = interimTranscript;
          const displayTranscript = this.finalAccumulator + (interimTranscript ? ` ${interimTranscript}` : '');
          this.currentCallbacks?.onInterim?.(displayTranscript.trim());
        };
      }
    } catch {
      this.recognition = null;
    }
  }

  public startListening(callbacks: SpeechCallbacks): boolean {
    this.currentCallbacks = callbacks;
    this.finalAccumulator = '';
    this.interimAccumulator = '';

    if (!this.isSupported()) {
      callbacks.onStateChange?.('unsupported');
      callbacks.onError?.("Voice input isn't supported in this browser. Try Chrome or use Demo Mode.");
      return false;
    }

    if (!this.recognition) {
      this.initRecognition();
    }

    if (!this.recognition) {
      callbacks.onStateChange?.('error');
      callbacks.onError?.('Could not initialize speech recognition engine.');
      return false;
    }

    try {
      this.recognition.start();
      return true;
    } catch (err: unknown) {
      if (err instanceof Error && err.name !== 'InvalidStateError') {
        callbacks.onError?.('Failed to start speech recognition.');
        callbacks.onStateChange?.('error');
      }
      return false;
    }
  }

  public stopListening(): void {
    if (!this.recognition || !this.isListeningState) return;

    try {
      this.isListeningState = false;
      this.recognition.stop();
      if (this.finalAccumulator.trim() || this.interimAccumulator.trim()) {
        const fullTranscript = (this.finalAccumulator + ' ' + this.interimAccumulator).trim();
        this.currentCallbacks?.onFinal?.(fullTranscript);
      }
    } catch {
      // Ignore stop errors if already stopped
    }
  }

  public abortListening(): void {
    if (!this.recognition) return;
    try {
      this.isListeningState = false;
      this.recognition.abort();
      this.currentCallbacks?.onStateChange?.('idle');
    } catch {
      // Ignore abort errors
    }
  }

  public isListening(): boolean {
    return this.isListeningState;
  }
}

export const speechService = new SpeechService();

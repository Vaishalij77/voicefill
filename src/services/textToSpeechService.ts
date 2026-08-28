export interface ReadBackSentence {
  key: string;
  section: string;
  text: string;
}

export class TextToSpeechService {
  private synth: SpeechSynthesis | null = null;
  private isSpeakingState = false;
  private currentQueue: ReadBackSentence[] = [];
  private currentIndex = 0;
  private onSentenceChangeCb?: (key: string, index: number) => void;
  private onCompleteCb?: () => void;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
    }
  }

  public isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  }

  public isSpeaking(): boolean {
    return this.isSpeakingState || (this.synth ? this.synth.speaking : false);
  }

  public stop(): void {
    if (!this.synth) return;
    this.synth.cancel();
    this.isSpeakingState = false;
    this.currentQueue = [];
    this.currentIndex = 0;
    this.onCompleteCb?.();
  }

  public pause(): void {
    if (!this.synth) return;
    this.synth.pause();
  }

  public resume(): void {
    if (!this.synth) return;
    this.synth.resume();
  }

  /**
   * Speak a simple string
   */
  public speak(text: string, onEnd?: () => void): void {
    if (!this.isSupported() || !this.synth) {
      onEnd?.();
      return;
    }

    this.stop();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.lang = 'en-US';

    utterance.onend = () => {
      this.isSpeakingState = false;
      onEnd?.();
    };

    utterance.onerror = () => {
      this.isSpeakingState = false;
      onEnd?.();
    };

    this.isSpeakingState = true;
    this.synth.speak(utterance);
  }

  /**
   * Reads back structured form sentences sequentially, firing callbacks as each section begins
   */
  public readForm(
    sentences: ReadBackSentence[],
    onSentenceChange: (key: string, index: number) => void,
    onComplete: () => void
  ): void {
    if (!this.isSupported() || !this.synth || sentences.length === 0) {
      onComplete();
      return;
    }

    this.stop();
    this.currentQueue = sentences;
    this.currentIndex = 0;
    this.onSentenceChangeCb = onSentenceChange;
    this.onCompleteCb = onComplete;
    this.isSpeakingState = true;

    this.speakNext();
  }

  private speakNext(): void {
    if (!this.synth || this.currentIndex >= this.currentQueue.length) {
      this.isSpeakingState = false;
      this.onCompleteCb?.();
      return;
    }

    const currentItem = this.currentQueue[this.currentIndex];
    this.onSentenceChangeCb?.(currentItem.key, this.currentIndex);

    const utterance = new SpeechSynthesisUtterance(currentItem.text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.lang = 'en-US';

    utterance.onend = () => {
      this.currentIndex++;
      if (this.isSpeakingState) {
        this.speakNext();
      }
    };

    utterance.onerror = () => {
      this.currentIndex++;
      if (this.isSpeakingState) {
        this.speakNext();
      }
    };

    this.synth.speak(utterance);
  }
}

export const textToSpeechService = new TextToSpeechService();

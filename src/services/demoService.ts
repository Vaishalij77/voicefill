export interface DemoStep {
  id: number;
  title: string;
  description: string;
  durationMs: number;
}

export const DEMO_STEPS: DemoStep[] = [
  { id: 1, title: 'Microphone Activation', description: 'VoiceFill activates speech recognition listener', durationMs: 1500 },
  { id: 2, title: 'Natural Speech Input', description: 'User speaks inspection details in natural language', durationMs: 6500 },
  { id: 3, title: 'AI Semantic Extraction', description: 'Processing audio transcript into structured data entities', durationMs: 2000 },
  { id: 4, title: 'Review Extracted Entities', description: 'Displays 11 structured data points mapped from speech', durationMs: 2500 },
  { id: 5, title: 'Populate Page 1 (Person)', description: 'Auto-filling Full Name, Phone, and Organization', durationMs: 2500 },
  { id: 6, title: 'Navigate Page 2 (Location)', description: 'Auto-filling Address, City, State, Date, & Type', durationMs: 2500 },
  { id: 7, title: 'Navigate Page 3 (Findings)', description: 'Auto-filling Finding Type, Severity, & Recommended Action', durationMs: 3000 },
  { id: 8, title: 'Conversational Correction', description: 'User says "Change the severity to high"', durationMs: 4000 },
  { id: 9, title: 'Review Form Summary', description: 'Displaying complete structured report summary', durationMs: 3000 },
  { id: 10, title: 'Voice Read-back', description: 'VoiceFill reads the completed inspection aloud', durationMs: 4500 },
  { id: 11, title: 'Final Submission', description: 'Verified report submitted with ID generation & audit trail', durationMs: 2500 },
];

export const DEMO_TRANSCRIPT =
  "My name is Sarah Johnson. My phone number is 202-555-0147. I'm with Community Housing Services. I'm doing a property inspection today at 1600 Pennsylvania Avenue in Washington DC. I found minor water damage in the basement. The severity is medium and I recommend scheduling a repair.";

export const DEMO_CORRECTION_TRANSCRIPT = "Change the severity to high.";

export class DemoService {
  private speedMultiplier = 1;

  public getSteps(): DemoStep[] {
    return DEMO_STEPS;
  }

  public setSpeed(multiplier: number) {
    this.speedMultiplier = multiplier;
  }

  public getSpeed(): number {
    return this.speedMultiplier;
  }
}

export const demoService = new DemoService();

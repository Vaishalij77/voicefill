export type InspectionType =
  | 'Safety Inspection'
  | 'Property Inspection'
  | 'Equipment Inspection'
  | 'Environmental Inspection';

export type FindingType =
  | 'No Issue'
  | 'Structural Damage'
  | 'Water Damage'
  | 'Electrical Issue'
  | 'Safety Hazard'
  | 'Equipment Failure'
  | 'Other';

export type SeverityType = 'Low' | 'Medium' | 'High' | 'Critical';

export type ActionType =
  | 'No Action Required'
  | 'Monitor'
  | 'Schedule Repair'
  | 'Immediate Repair'
  | 'Escalate';

export interface FieldState<T = string> {
  value: T | null;
  source: string | null;
  confidence: number | null;
  confirmed: boolean;
  interpretedFrom?: string;
  lastUpdated?: number;
}

export interface FormDataState {
  // Page 1 - Person Information
  fullName: FieldState<string>;
  phone: FieldState<string>;
  email: FieldState<string>;
  organization: FieldState<string>;
  role: FieldState<string>;

  // Page 2 - Location & Inspection
  streetAddress: FieldState<string>;
  city: FieldState<string>;
  state: FieldState<string>;
  zipCode: FieldState<string>;
  inspectionDate: FieldState<string>;
  inspectionType: FieldState<InspectionType>;

  // Page 3 - Findings
  findingType: FieldState<FindingType>;
  severity: FieldState<SeverityType>;
  description: FieldState<string>;
  recommendedAction: FieldState<ActionType>;
  additionalComments: FieldState<string>;
}

export type FormFieldKey = keyof FormDataState;

export interface ExtractedEntity {
  field: FormFieldKey;
  value: string;
  source: string;
  confidence: number;
  interpretedFrom?: string;
}

export interface ExtractionResult {
  entities: ExtractedEntity[];
  intent: 'fill' | 'correction' | 'navigation' | 'readback' | 'submit' | 'unknown';
  navigationTarget?: number | 'next' | 'prev' | 'review';
  rawTranscript: string;
}

export interface ValidationError {
  field: FormFieldKey;
  message: string;
}

export interface SubmissionReceipt {
  submissionId: string;
  timestamp: string;
  completedFieldsCount: number;
  totalFieldsCount: number;
  data: Record<string, string | null>;
  auditTrail: {
    field: string;
    value: string | null;
    source: string | null;
    confidence: number | null;
    interpretedFrom?: string;
  }[];
}

export type VoiceState = 'idle' | 'listening' | 'processing' | 'results' | 'error' | 'unsupported';
export type AssistantMode = 'free_speech' | 'guided';
export type TextSize = 'normal' | 'large' | 'xlarge';

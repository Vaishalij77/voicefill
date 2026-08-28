import React, { createContext, useContext, useState } from 'react';
import type {
  ExtractedEntity,
  FormDataState,
  FormFieldKey,
  SubmissionReceipt,
} from '../types/form';
import { formValidationService } from '../services/formValidationService';
import { useAccessibility } from './AccessibilityContext';

const createEmptyField = <T,>(initialVal: T | null = null) => ({
  value: initialVal,
  source: null,
  confidence: null,
  confirmed: false,
});

const initialFormData: FormDataState = {
  // Page 1
  fullName: createEmptyField<string>(),
  phone: createEmptyField<string>(),
  email: createEmptyField<string>(),
  organization: createEmptyField<string>(),
  role: createEmptyField<string>(),

  // Page 2
  streetAddress: createEmptyField<string>(),
  city: createEmptyField<string>(),
  state: createEmptyField<string>(),
  zipCode: createEmptyField<string>(),
  inspectionDate: createEmptyField<string>(),
  inspectionType: createEmptyField<any>(),

  // Page 3
  findingType: createEmptyField<any>(),
  severity: createEmptyField<any>(),
  description: createEmptyField<string>(),
  recommendedAction: createEmptyField<any>(),
  additionalComments: createEmptyField<string>(),
};

interface FormContextType {
  formData: FormDataState;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  nextPage: () => boolean;
  prevPage: () => boolean;
  updateField: (
    key: FormFieldKey,
    value: any,
    metadata?: { source?: string; confidence?: number; interpretedFrom?: string; confirmed?: boolean }
  ) => void;
  applyExtractedEntities: (entities: ExtractedEntity[]) => { updatedCount: number; fields: FormFieldKey[] };
  clearField: (key: FormFieldKey) => void;
  resetForm: () => void;
  recentlyUpdatedFields: Set<FormFieldKey>;
  submissionReceipt: SubmissionReceipt | null;
  submitForm: () => SubmissionReceipt | null;
  completedFieldsCount: number;
  totalFieldsCount: number;
}

const FormContext = createContext<FormContextType | undefined>(undefined);

export const FormProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [formData, setFormData] = useState<FormDataState>(initialFormData);
  const [currentPage, setCurrentPageState] = useState<number>(1);
  const [recentlyUpdatedFields, setRecentlyUpdatedFields] = useState<Set<FormFieldKey>>(new Set());
  const [submissionReceipt, setSubmissionReceipt] = useState<SubmissionReceipt | null>(null);
  const { announce } = useAccessibility();

  const totalFieldsCount = Object.keys(initialFormData).length;
  const completedFieldsCount = (Object.keys(formData) as FormFieldKey[]).filter(
    k => formData[k].value !== null && formData[k].value !== ''
  ).length;

  const setCurrentPage = (page: number) => {
    if (page >= 1 && page <= 4) {
      setCurrentPageState(page);
      const pageTitle = page === 4 ? 'Review and Confirmation' : `Step ${page} of 3`;
      announce(`Navigated to ${pageTitle}`);
    }
  };

  const nextPage = (): boolean => {
    if (currentPage < 4) {
      setCurrentPage(currentPage + 1);
      return true;
    }
    return false;
  };

  const prevPage = (): boolean => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      return true;
    }
    return false;
  };

  const triggerFieldUpdateHighlight = (fields: FormFieldKey[]) => {
    setRecentlyUpdatedFields(new Set(fields));
    setTimeout(() => {
      setRecentlyUpdatedFields(new Set());
    }, 2000);
  };

  const updateField = (
    key: FormFieldKey,
    value: any,
    metadata?: { source?: string; confidence?: number; interpretedFrom?: string; confirmed?: boolean }
  ) => {
    setFormData(prev => ({
      ...prev,
      [key]: {
        value: value !== undefined && value !== '' ? value : null,
        source: metadata?.source ?? prev[key].source,
        confidence: metadata?.confidence ?? (value ? 1.0 : null),
        confirmed: metadata?.confirmed ?? prev[key].confirmed,
        interpretedFrom: metadata?.interpretedFrom ?? prev[key].interpretedFrom,
        lastUpdated: Date.now(),
      },
    }));

    triggerFieldUpdateHighlight([key]);
    announce(`Updated ${formValidationService.getFieldLabel(key)} to ${value}`);
  };

  const applyExtractedEntities = (entities: ExtractedEntity[]): { updatedCount: number; fields: FormFieldKey[] } => {
    if (entities.length === 0) return { updatedCount: 0, fields: [] };

    const updatedKeys: FormFieldKey[] = [];

    setFormData(prev => {
      const next = { ...prev };
      entities.forEach(entity => {
        if (entity.field in next) {
          next[entity.field] = {
            value: entity.value as any,
            source: entity.source,
            confidence: entity.confidence,
            confirmed: true,
            interpretedFrom: entity.interpretedFrom,
            lastUpdated: Date.now(),
          };
          updatedKeys.push(entity.field);
        }
      });
      return next;
    });

    triggerFieldUpdateHighlight(updatedKeys);
    announce(`Applied ${updatedKeys.length} fields from speech recognition.`);
    return { updatedCount: updatedKeys.length, fields: updatedKeys };
  };

  const clearField = (key: FormFieldKey) => {
    setFormData(prev => ({
      ...prev,
      [key]: createEmptyField(),
    }));
    announce(`Cleared ${formValidationService.getFieldLabel(key)}`);
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setCurrentPageState(1);
    setSubmissionReceipt(null);
    announce('Form reset to initial state.');
  };

  const submitForm = (): SubmissionReceipt | null => {
    const check = formValidationService.isFormSubmittable(formData);
    if (!check.isValid) {
      announce(`Cannot submit form. Missing required fields: ${check.missingFields.map(f => formValidationService.getFieldLabel(f)).join(', ')}`, 'assertive');
      return null;
    }

    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const timeStr = `${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
    const submissionId = `VF-${dateStr}-${timeStr}`;

    const dataRecord: Record<string, string | null> = {};
    const auditTrail: SubmissionReceipt['auditTrail'] = [];

    (Object.keys(formData) as FormFieldKey[]).forEach(k => {
      const field = formData[k];
      dataRecord[k] = field.value as string | null;
      if (field.value !== null) {
        auditTrail.push({
          field: formValidationService.getFieldLabel(k),
          value: field.value as string | null,
          source: field.source,
          confidence: field.confidence,
          interpretedFrom: field.interpretedFrom,
        });
      }
    });

    const receipt: SubmissionReceipt = {
      submissionId,
      timestamp: now.toLocaleString(),
      completedFieldsCount,
      totalFieldsCount,
      data: dataRecord,
      auditTrail,
    };

    setSubmissionReceipt(receipt);
    announce(`Form submitted successfully. Reference ID: ${submissionId}`);
    return receipt;
  };

  return (
    <FormContext.Provider
      value={{
        formData,
        currentPage,
        setCurrentPage,
        nextPage,
        prevPage,
        updateField,
        applyExtractedEntities,
        clearField,
        resetForm,
        recentlyUpdatedFields,
        submissionReceipt,
        submitForm,
        completedFieldsCount,
        totalFieldsCount,
      }}
    >
      {children}
    </FormContext.Provider>
  );
};

export const useFormState = (): FormContextType => {
  const context = useContext(FormContext);
  if (!context) {
    throw new Error('useFormState must be used within a FormProvider');
  }
  return context;
};

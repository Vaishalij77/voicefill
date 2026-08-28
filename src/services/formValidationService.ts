import type { FormDataState, FormFieldKey, ValidationError } from '../types/form';

export class FormValidationService {
  /**
   * Required fields per page
   */
  public getRequiredFieldsForPage(page: number): FormFieldKey[] {
    switch (page) {
      case 1:
        return ['fullName', 'phone'];
      case 2:
        return ['streetAddress', 'city', 'state'];
      case 3:
        return ['findingType', 'severity'];
      default:
        return [];
    }
  }

  /**
   * All mandatory fields required before final submission
   */
  public getAllRequiredFields(): FormFieldKey[] {
    return ['fullName', 'phone', 'streetAddress', 'city', 'state', 'findingType', 'severity'];
  }

  /**
   * Validates a single field value
   */
  public validateField(key: FormFieldKey, value: string | null): string | null {
    if (!value || !value.trim()) {
      return null; // Empty field validation handled by required check
    }

    const trimmed = value.trim();

    switch (key) {
      case 'phone': {
        const digits = trimmed.replace(/\D/g, '');
        if (digits.length < 10 || digits.length > 11) {
          return 'Please provide a valid 10-digit phone number (e.g., 202-555-0147).';
        }
        break;
      }
      case 'email': {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(trimmed)) {
          return 'Please provide a valid email address (e.g., name@domain.com).';
        }
        break;
      }
      case 'zipCode': {
        const zipRegex = /^\d{5}(-\d{4})?$/;
        if (!zipRegex.test(trimmed)) {
          return 'Please provide a valid 5-digit US ZIP code (e.g., 20006).';
        }
        break;
      }
      case 'state': {
        if (trimmed.length > 25) {
          return 'State name or 2-letter code is too long.';
        }
        break;
      }
    }

    return null;
  }

  /**
   * Validates an entire page and returns list of missing or invalid fields
   */
  public validatePage(page: number, formData: FormDataState): ValidationError[] {
    const errors: ValidationError[] = [];
    const required = this.getRequiredFieldsForPage(page);

    for (const key of required) {
      const field = formData[key];
      if (!field.value || !field.value.trim()) {
        errors.push({
          field: key,
          message: `${this.getFieldLabel(key)} is required.`,
        });
      }
    }

    // Check specific formats on this page
    const pageFields = this.getPageFields(page);
    for (const key of pageFields) {
      const field = formData[key];
      if (field.value) {
        const formatError = this.validateField(key, field.value);
        if (formatError) {
          errors.push({
            field: key,
            message: formatError,
          });
        }
      }
    }

    return errors;
  }

  /**
   * Identifies any missing required fields across the whole form
   */
  public getMissingRequiredFields(formData: FormDataState): FormFieldKey[] {
    const allRequired = this.getAllRequiredFields();
    return allRequired.filter(key => !formData[key].value || !formData[key].value.trim());
  }

  /**
   * Checks if form is valid for final submission
   */
  public isFormSubmittable(formData: FormDataState): { isValid: boolean; missingFields: FormFieldKey[]; errors: ValidationError[] } {
    const missing = this.getMissingRequiredFields(formData);
    const errors: ValidationError[] = [];

    // Format validations on any populated fields
    (Object.keys(formData) as FormFieldKey[]).forEach(key => {
      const val = formData[key].value;
      if (val) {
        const err = this.validateField(key, val);
        if (err) errors.push({ field: key, message: err });
      }
    });

    return {
      isValid: missing.length === 0 && errors.length === 0,
      missingFields: missing,
      errors,
    };
  }

  /**
   * Friendly human-readable label
   */
  public getFieldLabel(key: FormFieldKey): string {
    const labels: Record<FormFieldKey, string> = {
      fullName: 'Full Name',
      phone: 'Phone Number',
      email: 'Email Address',
      organization: 'Organization',
      role: 'Role',
      streetAddress: 'Street Address',
      city: 'City',
      state: 'State',
      zipCode: 'ZIP Code',
      inspectionDate: 'Inspection Date',
      inspectionType: 'Inspection Type',
      findingType: 'Finding Type',
      severity: 'Finding Severity',
      description: 'Notes / Description',
      recommendedAction: 'Recommended Action',
      additionalComments: 'Additional Comments',
    };
    return labels[key] || key;
  }

  private getPageFields(page: number): FormFieldKey[] {
    switch (page) {
      case 1:
        return ['fullName', 'phone', 'email', 'organization', 'role'];
      case 2:
        return ['streetAddress', 'city', 'state', 'zipCode', 'inspectionDate', 'inspectionType'];
      case 3:
        return ['findingType', 'severity', 'description', 'recommendedAction', 'additionalComments'];
      default:
        return [];
    }
  }
}

export const formValidationService = new FormValidationService();

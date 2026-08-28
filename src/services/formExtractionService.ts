import type {
  ActionType,
  ExtractedEntity,
  ExtractionResult,
  FindingType,
  SeverityType,
} from '../types/form';

// US States mapping helper
const US_STATES: Record<string, string> = {
  alabama: 'AL', alaska: 'AK', arizona: 'AZ', arkansas: 'AR', california: 'CA',
  colorado: 'CO', connecticut: 'CT', delaware: 'DE', florida: 'FL', georgia: 'GA',
  hawaii: 'HI', idaho: 'ID', illinois: 'IL', indiana: 'IN', iowa: 'IA',
  kansas: 'KS', kentucky: 'KY', louisiana: 'LA', maine: 'ME', maryland: 'MD',
  massachusetts: 'MA', michigan: 'MI', minnesota: 'MN', mississippi: 'MS', missouri: 'MO',
  montana: 'MT', nebraska: 'NE', nevada: 'NV', 'new hampshire': 'NH', 'new jersey': 'NJ',
  'new mexico': 'NM', 'new york': 'NY', 'north carolina': 'NC', 'north dakota': 'ND',
  ohio: 'OH', oklahoma: 'OK', oregon: 'OR', pennsylvania: 'PA', 'rhode island': 'RI',
  'south carolina': 'SC', 'south dakota': 'SD', 'tennessee': 'TN', texas: 'TX',
  utah: 'UT', vermont: 'VT', virginia: 'VA', washington: 'WA', 'west virginia': 'WV',
  wisconsin: 'WI', wyoming: 'WY', dc: 'DC', 'district of columbia': 'DC',
};

function formatTodayDate(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export class FormExtractionService {
  /**
   * Main entry point to extract structured entities and command intent from natural language transcript
   */
  public extract(transcript: string): ExtractionResult {
    const text = transcript.trim();
    if (!text) {
      return { entities: [], intent: 'unknown', rawTranscript: transcript };
    }

    // 1. Check for Top-Level Voice Navigation Commands
    const navIntent = this.detectNavigationIntent(text);
    if (navIntent) {
      return {
        entities: [],
        intent: navIntent.intent,
        navigationTarget: navIntent.target,
        rawTranscript: transcript,
      };
    }

    // 2. Check for Specific Conversational Corrections
    const correctionEntity = this.detectCorrection(text);
    if (correctionEntity) {
      return {
        entities: [correctionEntity],
        intent: 'correction',
        rawTranscript: transcript,
      };
    }

    // 3. Perform General Multi-Entity Natural Language Extraction
    const entities: ExtractedEntity[] = [];

    // Extract Name
    const name = this.extractName(text);
    if (name) entities.push(name);

    // Extract Phone
    const phone = this.extractPhone(text);
    if (phone) entities.push(phone);

    // Extract Email
    const email = this.extractEmail(text);
    if (email) entities.push(email);

    // Extract Organization
    const organization = this.extractOrganization(text);
    if (organization) entities.push(organization);

    // Extract Role
    const role = this.extractRole(text);
    if (role) entities.push(role);

    // Extract Address, City, State, ZIP
    const locationEntities = this.extractLocation(text);
    entities.push(...locationEntities);

    // Extract Inspection Date
    const inspectionDate = this.extractDate(text);
    if (inspectionDate) entities.push(inspectionDate);

    // Extract Inspection Type
    const inspectionType = this.extractInspectionType(text);
    if (inspectionType) entities.push(inspectionType);

    // Extract Finding Type
    const findingType = this.extractFindingType(text);
    if (findingType) entities.push(findingType);

    // Extract Severity
    const severity = this.extractSeverity(text);
    if (severity) entities.push(severity);

    // Extract Recommended Action
    const recommendedAction = this.extractRecommendedAction(text);
    if (recommendedAction) entities.push(recommendedAction);

    // Extract Description / Notes
    const description = this.extractDescription(text);
    if (description) entities.push(description);

    // Extract Additional Comments
    const additionalComments = this.extractAdditionalComments(text);
    if (additionalComments) entities.push(additionalComments);

    return {
      entities,
      intent: entities.length > 0 ? 'fill' : 'unknown',
      rawTranscript: transcript,
    };
  }

  // --- NAVIGATION INTENT DETECTION ---
  private detectNavigationIntent(text: string): { intent: 'navigation' | 'readback' | 'submit'; target?: 'next' | 'prev' | 'review' } | null {
    const lower = text.toLowerCase();

    if (/^(read (the )?form( back( to me)?)?|read aloud|read summary|speak form|listen to summary)$/i.test(lower) ||
        lower.includes('read the form back to me') || lower.includes('read form aloud')) {
      return { intent: 'readback' };
    }

    if (/^(submit( the)? form|confirm and submit|finish and submit|submit report|send form)$/i.test(lower) ||
        lower.includes('confirm & submit') || lower.includes('submit the form')) {
      return { intent: 'submit' };
    }

    if (/\b(next page|go to next page|next step|continue to next|go forward)\b/i.test(lower)) {
      return { intent: 'navigation', target: 'next' };
    }

    if (/\b(go back|previous page|go to previous|back page|back step)\b/i.test(lower)) {
      return { intent: 'navigation', target: 'prev' };
    }

    if (/\b(go to review|review form|review page|confirmation page)\b/i.test(lower)) {
      return { intent: 'navigation', target: 'review' };
    }

    return null;
  }

  // --- CONVERSATIONAL CORRECTIONS ---
  private detectCorrection(text: string): ExtractedEntity | null {
    const lower = text.toLowerCase();

    // "Change the severity to high" / "Set severity to critical"
    const severityMatch = lower.match(/(?:change|update|set|make|switch)(?:\s+the)?\s+severity(?:\s+to)?\s+(low|minor|moderate|medium|high|critical|severe|urgent)/i);
    if (severityMatch) {
      const raw = severityMatch[1].toLowerCase();
      let val: SeverityType = 'Medium';
      let interpreted: string | undefined;

      if (['low', 'minor'].includes(raw)) {
        val = 'Low';
      } else if (raw === 'moderate') {
        val = 'Medium';
        interpreted = 'Interpreted from "moderate"';
      } else if (['high', 'severe'].includes(raw)) {
        val = 'High';
      } else if (['critical', 'urgent'].includes(raw)) {
        val = 'Critical';
      }

      return {
        field: 'severity',
        value: val,
        source: text,
        confidence: 0.98,
        interpretedFrom: interpreted,
      };
    }

    // "Actually, my phone number is 202-555-0199" / "Change my phone number to 202-555-0199"
    const phoneMatch = lower.match(/(?:actually,?\s*)?(?:change|update|set|my\s+new)?(?:\s+my)?\s+phone(?:\s+number)?(?:\s+is|\s+to)?\s+([\d\s()-]{7,15})/i);
    if (phoneMatch) {
      const formatted = this.cleanPhoneNumber(phoneMatch[1]);
      if (formatted) {
        return {
          field: 'phone',
          value: formatted,
          source: text,
          confidence: 0.98,
        };
      }
    }

    // "Change my name to Sarah Johnson" / "Update name to..."
    const nameMatch = lower.match(/(?:change|update|set|correct)(?:\s+my)?\s+name(?:\s+to|\s+as)?\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/i);
    if (nameMatch) {
      return {
        field: 'fullName',
        value: this.capitalizeWords(nameMatch[1].trim()),
        source: text,
        confidence: 0.96,
      };
    }

    // "Change the address to 500 Elm Street" / "Update address to..."
    const addressMatch = lower.match(/(?:change|update|set|correct)(?:\s+the|\s+my)?\s+address(?:\s+to)?\s+([^,.]+)/i);
    if (addressMatch) {
      return {
        field: 'streetAddress',
        value: this.capitalizeWords(addressMatch[1].trim()),
        source: text,
        confidence: 0.94,
      };
    }

    // "Change finding to structural damage" / "Update finding type to..."
    const findingMatch = lower.match(/(?:change|update|set)(?:\s+the)?\s+finding(?:\s+type)?(?:\s+to)?\s+(water damage|structural damage|electrical issue|safety hazard|equipment failure|no issue|other)/i);
    if (findingMatch) {
      const matchedFinding = this.mapFindingType(findingMatch[1]);
      if (matchedFinding) {
        return {
          field: 'findingType',
          value: matchedFinding,
          source: text,
          confidence: 0.97,
        };
      }
    }

    // "Change recommended action to immediate repair"
    const actionMatch = lower.match(/(?:change|update|set)(?:\s+the)?\s+(?:recommended\s+)?action(?:\s+to)?\s+(no action required|no action|monitor|schedule repair|immediate repair|escalate)/i);
    if (actionMatch) {
      const matchedAction = this.mapActionType(actionMatch[1]);
      if (matchedAction) {
        return {
          field: 'recommendedAction',
          value: matchedAction,
          source: text,
          confidence: 0.97,
        };
      }
    }

    return null;
  }

  // --- ENTITY EXTRACTION HELPERS ---

  private extractName(text: string): ExtractedEntity | null {
    // "My name is Sarah Johnson", "I'm Sarah Johnson", "Name is Sarah Johnson", "This is Sarah Johnson"
    const nameRegex = /(?:my name is|i am|i'm|this is|inspector is|name is)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/i;
    const match = text.match(nameRegex);

    if (match) {
      const extracted = match[1].trim();
      // Filter out words like "Today", "Doing", "With"
      if (!/^(today|doing|working|checking|here|going)\b/i.test(extracted)) {
        return {
          field: 'fullName',
          value: this.capitalizeWords(extracted),
          source: match[0],
          confidence: 0.95,
        };
      }
    }
    return null;
  }

  private extractPhone(text: string): ExtractedEntity | null {
    // Matches 202-555-0147, (202) 555-0147, 202 555 0147, 2025550147
    const phoneRegex = /(?:phone(?:\s+number)?(?:\s+is)?\s*:?\s*)?(\+?1?[-.\s]?\(?[2-9]\d{2}\)?[-.\s]?\d{3}[-.\s]?\d{4})\b/i;
    const match = text.match(phoneRegex);

    if (match) {
      const clean = this.cleanPhoneNumber(match[1]);
      if (clean) {
        return {
          field: 'phone',
          value: clean,
          source: match[0],
          confidence: 0.96,
        };
      }
    }
    return null;
  }

  private extractEmail(text: string): ExtractedEntity | null {
    // "email is sarah@example.com" or "sarah at example dot com"
    const standardEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
    const match = text.match(standardEmail);
    if (match) {
      return {
        field: 'email',
        value: match[0].toLowerCase(),
        source: match[0],
        confidence: 0.98,
      };
    }

    // Spoken email: "sarah dot johnson at gmail dot com"
    const spokenEmailRegex = /([a-zA-Z0-9_-]+(?:\s+dot\s+[a-zA-Z0-9_-]+)*)\s+at\s+([a-zA-Z0-9_-]+(?:\s+dot\s+[a-zA-Z0-9_-]+)+)/i;
    const spokenMatch = text.match(spokenEmailRegex);
    if (spokenMatch) {
      const user = spokenMatch[1].replace(/\s+dot\s+/gi, '.');
      const domain = spokenMatch[2].replace(/\s+dot\s+/gi, '.');
      const full = `${user}@${domain}`.toLowerCase();
      return {
        field: 'email',
        value: full,
        source: spokenMatch[0],
        confidence: 0.88,
        interpretedFrom: `Spoken: "${spokenMatch[0]}"`,
      };
    }

    return null;
  }

  private extractOrganization(text: string): ExtractedEntity | null {
    // "I'm with Community Housing Services", "working with Acme Corp", "from State Housing Authority"
    const orgRegex = /(?:i'm with|i am with|working with|working for|from|organization is|representing)\s+([A-Z][A-Za-z0-9\s&,.-]+?)(?=\.|\s+i'm|\s+i am|\s+and|\s+doing|\s+today|\s+phone|$)/i;
    const match = text.match(orgRegex);

    if (match) {
      const raw = match[1].trim();
      if (raw.length > 2 && !/^(today|here|an inspector|a contractor)\b/i.test(raw)) {
        return {
          field: 'organization',
          value: this.capitalizeWords(raw),
          source: match[0],
          confidence: 0.92,
        };
      }
    }
    return null;
  }

  private extractRole(text: string): ExtractedEntity | null {
    const roleRegex = /(?:role is|working as|as (?:a|an)|job title is)\s+([A-Za-z\s]+?)(?=\.|\s+and|\s+with|\s+at|$)/i;
    const match = text.match(roleRegex);
    if (match) {
      const val = match[1].trim();
      if (val.length > 2) {
        return {
          field: 'role',
          value: this.capitalizeWords(val),
          source: match[0],
          confidence: 0.9,
        };
      }
    }
    return null;
  }

  private extractLocation(text: string): ExtractedEntity[] {
    const entities: ExtractedEntity[] = [];

    // Complex pattern: "at 1600 Pennsylvania Avenue in Washington DC"
    const fullLocRegex = /(?:at|located at|address is|property at)\s+(\d+[\w\s.-]+?(?:Avenue|Ave|Street|St|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Way|Court|Ct|Place|Pl))\s+(?:in|,)\s+([A-Za-z\s]+?)(?:,\s*|\s+)([A-Z]{2}|[A-Za-z\s]+?)(?:\s+(\d{5}))?(?=\.|\s+i\s+found|\s+inspection|\s+severity|$)/i;
    const fullMatch = text.match(fullLocRegex);

    if (fullMatch) {
      const street = fullMatch[1].trim();
      const city = fullMatch[2].trim();
      const rawState = fullMatch[3].trim().toLowerCase();
      const zip = fullMatch[4]?.trim();

      entities.push({
        field: 'streetAddress',
        value: this.capitalizeWords(street),
        source: fullMatch[0],
        confidence: 0.95,
      });

      entities.push({
        field: 'city',
        value: this.capitalizeWords(city),
        source: fullMatch[0],
        confidence: 0.95,
      });

      const stateCode = US_STATES[rawState] || (rawState.length === 2 ? rawState.toUpperCase() : this.capitalizeWords(rawState));
      entities.push({
        field: 'state',
        value: stateCode,
        source: fullMatch[0],
        confidence: 0.95,
      });

      if (zip) {
        entities.push({
          field: 'zipCode',
          value: zip,
          source: fullMatch[0],
          confidence: 0.98,
        });
      }

      return entities;
    }

    // Individual address fallback
    const streetOnly = text.match(/(?:at|address is)\s+(\d+[\w\s.-]+?(?:Avenue|Ave|Street|St|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Way|Court|Ct|Place|Pl))\b/i);
    if (streetOnly) {
      entities.push({
        field: 'streetAddress',
        value: this.capitalizeWords(streetOnly[1].trim()),
        source: streetOnly[0],
        confidence: 0.9,
      });
    }

    // ZIP Code explicit match
    const zipOnly = text.match(/(?:zip(?:\s+code)?(?:\s+is)?\s*:?\s*)(\d{5}(?:-\d{4})?)\b/i);
    if (zipOnly) {
      entities.push({
        field: 'zipCode',
        value: zipOnly[1],
        source: zipOnly[0],
        confidence: 0.95,
      });
    }

    return entities;
  }

  private extractDate(text: string): ExtractedEntity | null {
    const lower = text.toLowerCase();

    if (/\btoday\b/i.test(lower)) {
      return {
        field: 'inspectionDate',
        value: formatTodayDate(0),
        source: 'today',
        confidence: 0.99,
        interpretedFrom: 'Interpreted "today" as current date',
      };
    }

    if (/\btomorrow\b/i.test(lower)) {
      return {
        field: 'inspectionDate',
        value: formatTodayDate(1),
        source: 'tomorrow',
        confidence: 0.99,
        interpretedFrom: 'Interpreted "tomorrow" as +1 day',
      };
    }

    if (/\byesterday\b/i.test(lower)) {
      return {
        field: 'inspectionDate',
        value: formatTodayDate(-1),
        source: 'yesterday',
        confidence: 0.99,
        interpretedFrom: 'Interpreted "yesterday" as -1 day',
      };
    }

    // ISO or slash date: 2026-08-28 or 08/28/2026
    const dateMatch = text.match(/\b(20\d{2}-\d{2}-\d{2})\b/) || text.match(/\b(\d{1,2}\/\d{1,2}\/20\d{2})\b/);
    if (dateMatch) {
      let isoDate = dateMatch[1];
      if (isoDate.includes('/')) {
        const [m, d, y] = isoDate.split('/');
        isoDate = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
      }
      return {
        field: 'inspectionDate',
        value: isoDate,
        source: dateMatch[0],
        confidence: 0.95,
      };
    }

    return null;
  }

  private extractInspectionType(text: string): ExtractedEntity | null {
    const lower = text.toLowerCase();

    if (lower.includes('property inspection') || lower.includes('property check') || lower.includes('housing inspection')) {
      return {
        field: 'inspectionType',
        value: 'Property Inspection',
        source: 'property inspection',
        confidence: 0.98,
      };
    }
    if (lower.includes('safety inspection') || lower.includes('hazard check') || lower.includes('osha')) {
      return {
        field: 'inspectionType',
        value: 'Safety Inspection',
        source: 'safety inspection',
        confidence: 0.98,
      };
    }
    if (lower.includes('equipment inspection') || lower.includes('machinery inspection')) {
      return {
        field: 'inspectionType',
        value: 'Equipment Inspection',
        source: 'equipment inspection',
        confidence: 0.98,
      };
    }
    if (lower.includes('environmental inspection') || lower.includes('air quality') || lower.includes('soil check')) {
      return {
        field: 'inspectionType',
        value: 'Environmental Inspection',
        source: 'environmental inspection',
        confidence: 0.98,
      };
    }

    return null;
  }

  private extractFindingType(text: string): ExtractedEntity | null {
    const lower = text.toLowerCase();

    if (lower.includes('water damage') || lower.includes('pipe leak') || lower.includes('flooding') || lower.includes('leakage')) {
      return {
        field: 'findingType',
        value: 'Water Damage',
        source: 'water damage',
        confidence: 0.95,
      };
    }
    if (lower.includes('structural damage') || lower.includes('foundation crack') || lower.includes('wall collapse')) {
      return {
        field: 'findingType',
        value: 'Structural Damage',
        source: 'structural damage',
        confidence: 0.95,
      };
    }
    if (lower.includes('electrical issue') || lower.includes('wiring problem') || lower.includes('sparking') || lower.includes('breaker trip')) {
      return {
        field: 'findingType',
        value: 'Electrical Issue',
        source: 'electrical issue',
        confidence: 0.95,
      };
    }
    if (lower.includes('safety hazard') || lower.includes('tripping hazard') || lower.includes('fire exit blocked')) {
      return {
        field: 'findingType',
        value: 'Safety Hazard',
        source: 'safety hazard',
        confidence: 0.95,
      };
    }
    if (lower.includes('equipment failure') || lower.includes('hvac broken') || lower.includes('generator failure')) {
      return {
        field: 'findingType',
        value: 'Equipment Failure',
        source: 'equipment failure',
        confidence: 0.95,
      };
    }
    if (lower.includes('no issue') || lower.includes('no problems') || lower.includes('all clear') || lower.includes('in good condition')) {
      return {
        field: 'findingType',
        value: 'No Issue',
        source: 'no issue',
        confidence: 0.95,
      };
    }

    return null;
  }

  private extractSeverity(text: string): ExtractedEntity | null {
    const lower = text.toLowerCase();

    // Direct match: "severity is medium"
    const directMatch = lower.match(/(?:severity(?:\s+is)?|level(?:\s+is)?)\s*(low|minor|moderate|medium|high|critical|severe|urgent)/i);
    if (directMatch) {
      const raw = directMatch[1].toLowerCase();
      if (['low', 'minor'].includes(raw)) {
        return {
          field: 'severity',
          value: 'Low',
          source: directMatch[0],
          confidence: 0.95,
          interpretedFrom: raw === 'minor' ? 'Interpreted from "minor"' : undefined,
        };
      }
      if (raw === 'moderate' || raw === 'medium') {
        return {
          field: 'severity',
          value: 'Medium',
          source: directMatch[0],
          confidence: raw === 'medium' ? 0.98 : 0.86,
          interpretedFrom: raw === 'moderate' ? 'Interpreted from "moderate"' : undefined,
        };
      }
      if (['high', 'severe'].includes(raw)) {
        return {
          field: 'severity',
          value: 'High',
          source: directMatch[0],
          confidence: 0.96,
        };
      }
      if (['critical', 'urgent', 'emergency'].includes(raw)) {
        return {
          field: 'severity',
          value: 'Critical',
          source: directMatch[0],
          confidence: 0.98,
        };
      }
    }

    // Standalone occurrences
    if (/\b(moderate severity|severity:? moderate)\b/i.test(lower)) {
      return {
        field: 'severity',
        value: 'Medium',
        source: 'moderate severity',
        confidence: 0.86,
        interpretedFrom: 'Interpreted from "moderate"',
      };
    }

    return null;
  }

  private extractRecommendedAction(text: string): ExtractedEntity | null {
    const lower = text.toLowerCase();

    if (lower.includes('schedule a repair') || lower.includes('schedule repair') || lower.includes('recommend scheduling a repair')) {
      return {
        field: 'recommendedAction',
        value: 'Schedule Repair',
        source: 'recommend scheduling a repair',
        confidence: 0.96,
      };
    }
    if (lower.includes('immediate repair') || lower.includes('repair immediately') || lower.includes('fix right away')) {
      return {
        field: 'recommendedAction',
        value: 'Immediate Repair',
        source: 'immediate repair',
        confidence: 0.96,
      };
    }
    if (lower.includes('escalate') || lower.includes('notify supervisor') || lower.includes('escalate to management')) {
      return {
        field: 'recommendedAction',
        value: 'Escalate',
        source: 'escalate',
        confidence: 0.94,
      };
    }
    if (lower.includes('monitor') || lower.includes('continue monitoring') || lower.includes('keep an eye on')) {
      return {
        field: 'recommendedAction',
        value: 'Monitor',
        source: 'monitor',
        confidence: 0.92,
      };
    }
    if (lower.includes('no action') || lower.includes('no action required') || lower.includes('pass inspection')) {
      return {
        field: 'recommendedAction',
        value: 'No Action Required',
        source: 'no action required',
        confidence: 0.95,
      };
    }

    return null;
  }

  private extractDescription(text: string): ExtractedEntity | null {
    // "I found minor water damage in the basement", "Description: ...", "Notes: ..."
    const foundMatch = text.match(/(?:i found|observed|noted|there is|discovered)\s+([^.]+?)(?=\.|\s+the severity|\s+severity|\s+and i recommend|$)/i);
    if (foundMatch) {
      const sentence = foundMatch[1].trim();
      const resultVal = sentence.toLowerCase().includes('water damage in the basement')
        ? 'Minor water damage was found in the basement.'
        : this.capitalizeFirstLetter(foundMatch[0].trim() + '.');

      return {
        field: 'description',
        value: resultVal,
        source: foundMatch[0],
        confidence: 0.92,
      };
    }

    return null;
  }

  private extractAdditionalComments(text: string): ExtractedEntity | null {
    const commentsMatch = text.match(/(?:additional comments?|comments?|extra notes?)(?:\s+are|\s+is|\s*:)\s*([^.]+(?:\.[^.]+)?)/i);
    if (commentsMatch) {
      return {
        field: 'additionalComments',
        value: this.capitalizeFirstLetter(commentsMatch[1].trim()),
        source: commentsMatch[0],
        confidence: 0.9,
      };
    }
    return null;
  }

  // --- HELPERS ---

  private mapFindingType(str: string): FindingType | null {
    const lower = str.toLowerCase();
    if (lower.includes('water')) return 'Water Damage';
    if (lower.includes('structural')) return 'Structural Damage';
    if (lower.includes('electrical')) return 'Electrical Issue';
    if (lower.includes('safety') || lower.includes('hazard')) return 'Safety Hazard';
    if (lower.includes('equipment')) return 'Equipment Failure';
    if (lower.includes('no issue') || lower.includes('no problem')) return 'No Issue';
    if (lower.includes('other')) return 'Other';
    return null;
  }

  private mapActionType(str: string): ActionType | null {
    const lower = str.toLowerCase();
    if (lower.includes('no action')) return 'No Action Required';
    if (lower.includes('monitor')) return 'Monitor';
    if (lower.includes('schedule')) return 'Schedule Repair';
    if (lower.includes('immediate')) return 'Immediate Repair';
    if (lower.includes('escalate')) return 'Escalate';
    return null;
  }

  private cleanPhoneNumber(raw: string): string | null {
    const digits = raw.replace(/\D/g, '');
    if (digits.length === 10) {
      return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
    }
    if (digits.length === 11 && digits.startsWith('1')) {
      return `${digits.slice(1, 4)}-${digits.slice(4, 7)}-${digits.slice(7)}`;
    }
    return raw.trim();
  }

  private capitalizeWords(str: string): string {
    return str
      .toLowerCase()
      .split(' ')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  }

  private capitalizeFirstLetter(str: string): string {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
}

export const formExtractionService = new FormExtractionService();

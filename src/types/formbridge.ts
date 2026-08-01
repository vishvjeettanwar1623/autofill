export interface CustomField {
  id: string;
  label: string;
  key: string;
  value: string;
  aliases: string[];
}

export interface PersonalInfo {
  fullName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface ProfessionalInfo {
  currentTitle: string;
  company: string;
  linkedIn: string;
  github: string;
  portfolio: string;
  yearsOfExperience: string;
  bio: string;
}

export interface EducationInfo {
  degree: string;
  university: string;
  graduationYear: string;
  major: string;
}

export interface UserProfile {
  id: string;
  updatedAt: string;
  personal: PersonalInfo;
  professional: ProfessionalInfo;
  education: EducationInfo;
  customFields: CustomField[];
}

export type LLMProvider = 'claude' | 'gemini' | 'openai';

export interface LLMConfig {
  provider: LLMProvider;
  apiKey: string;
  model: string;
  confidenceThreshold: number; // e.g. 0.75 below which LLM fallback triggers
}

export interface DomainFieldMapping {
  profileKey: string;
  confidence: number;
  updatedAt: string;
  source: 'local' | 'llm' | 'manual';
}

export interface DomainMappingCache {
  hostname: string;
  mappings: Record<string, DomainFieldMapping>; // key is field label / signature
}

export interface DetectedFieldInfo {
  id: string;
  selector: string;
  tagName: string;
  inputType: string;
  extractedLabel: string;
  nameAttr: string;
  idAttr: string;
  placeholder: string;
  ariaLabel: string;
  isFilled?: boolean;
}

export interface FieldMatchResult {
  fieldId: string;
  extractedLabel: string;
  profileKey: string | null;
  valueToFill: string | null;
  confidence: number;
  matchSource: 'local' | 'llm' | 'cache' | 'none';
}

export interface FormBridgeSettings {
  llmConfig: LLMConfig;
  autoHighlightOnFill: boolean;
  highlightDurationMs: number;
  showFloatingBadge: boolean;
}

export interface ContentScriptMessage {
  type: 'DETECT_FIELDS' | 'FILL_FORM' | 'GET_FIELD_SUMMARY' | 'HIGHLIGHT_FIELDS';
  payload?: any;
}

export interface ExtensionResponse {
  success: boolean;
  data?: any;
  error?: string;
}

import { distance } from 'fastest-levenshtein';
import { UserProfile, FieldMatchResult } from '../types/formbridge';

// Standard profile fields mapping table
const STANDARD_FIELD_ALIASES: Record<string, string[]> = {
  'personal.fullName': ['full name', 'your name', 'applicant name', 'name', 'candidate name', 'complete name', 'enter your name'],
  'personal.firstName': ['first name', 'given name', 'fname', 'first_name'],
  'personal.lastName': ['last name', 'surname', 'family name', 'lname', 'last_name'],
  'personal.email': ['email address', 'e-mail', 'email', 'contact email', 'primary email', 'your email', 'work email'],
  'personal.phone': ['phone number', 'telephone', 'mobile', 'contact number', 'cell phone', 'phone', 'mobile number'],
  'personal.address': ['street address', 'address line 1', 'mailing address', 'home address', 'address', 'residential address'],
  'personal.city': ['city', 'town', 'municipality', 'location city'],
  'personal.state': ['state', 'province', 'region', 'state/province'],
  'personal.zipCode': ['zip code', 'postal code', 'postcode', 'zip', 'pin code', 'pincode'],
  'personal.country': ['country', 'nation', 'country of residence'],
  'professional.currentTitle': ['current title', 'job title', 'designation', 'role', 'position', 'current role', 'headline'],
  'professional.company': ['current company', 'employer', 'organization', 'company name', 'company'],
  'professional.linkedIn': ['linkedin profile', 'linkedin url', 'linkedin', 'linkedin link', 'social link linkedin'],
  'professional.github': ['github profile', 'github url', 'github', 'github link', 'code repository'],
  'professional.portfolio': ['portfolio url', 'website', 'personal website', 'personal site', 'portfolio link', 'blog url'],
  'professional.yearsOfExperience': ['years of experience', 'experience in years', 'total experience', 'yoe', 'years experience'],
  'professional.bio': ['about you', 'bio', 'summary', 'short bio', 'professional summary', 'brief intro', 'introduction'],
  'education.degree': ['degree', 'qualification', 'education level', 'highest degree', 'degree obtained'],
  'education.university': ['university', 'college', 'school', 'institution', 'alma mater', 'university name'],
  'education.graduationYear': ['graduation year', 'year of graduation', 'grad year', 'end year', 'completion year'],
  'education.major': ['major', 'field of study', 'specialization', 'branch', 'course'],
};

/**
 * Normalizes input strings for robust fuzzy comparison
 */
export function normalizeText(text: string): string {
  if (!text) return '';
  return text
    .toLowerCase()
    .replace(/[*:\(\)\[\]"'`]/g, '') // remove asterisks, colons, brackets, quotes
    .replace(/\b(required|optional|enter your|please enter|your)\b/gi, '') // remove common form filler prompt words
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Calculates string similarity ratio between 0.0 and 1.0 using Levenshtein distance
 */
export function getSimilarityScore(str1: string, str2: string): number {
  const norm1 = normalizeText(str1);
  const norm2 = normalizeText(str2);

  if (!norm1 || !norm2) return 0;
  if (norm1 === norm2) return 1.0;
  if (norm1.includes(norm2) || norm2.includes(norm1)) return 0.90;

  const maxLen = Math.max(norm1.length, norm2.length);
  if (maxLen === 0) return 1.0;

  const levDistance = distance(norm1, norm2);
  const similarity = 1 - levDistance / maxLen;

  return Math.max(0, similarity);
}

/**
 * Retrieves the nested string value from UserProfile by key string (e.g. 'personal.email')
 */
export function getProfileValueByKey(profile: UserProfile, key: string): string | null {
  if (!key || !profile) return null;

  if (key.startsWith('custom.')) {
    const customId = key.replace('custom.', '');
    const found = profile.customFields.find((f) => f.id === customId || f.key === customId);
    return found ? found.value : null;
  }

  const parts = key.split('.');
  let current: any = profile;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = current[part];
    } else {
      return null;
    }
  }

  return typeof current === 'string' ? current : null;
}

/**
 * Performs Pass 1 Local Fuzzy Matching for a detected field against a user profile
 */
export function matchFieldLocally(
  fieldLabel: string,
  profile: UserProfile,
  threshold: number = 0.65
): FieldMatchResult {
  const normLabel = normalizeText(fieldLabel);

  if (!normLabel) {
    return {
      fieldId: '',
      extractedLabel: fieldLabel,
      profileKey: null,
      valueToFill: null,
      confidence: 0,
      matchSource: 'none',
    };
  }

  let bestKey: string | null = null;
  let highestScore = 0;

  // 1. Check Standard Profile Fields
  for (const [profileKey, aliases] of Object.entries(STANDARD_FIELD_ALIASES)) {
    for (const alias of aliases) {
      const normAlias = normalizeText(alias);
      const score = getSimilarityScore(normLabel, normAlias);

      if (score > highestScore) {
        highestScore = score;
        bestKey = profileKey;
      }
    }
  }

  // 2. Check Custom Fields in User Profile
  if (profile.customFields && profile.customFields.length > 0) {
    for (const customField of profile.customFields) {
      const customKey = `custom.${customField.id}`;
      const candidates = [customField.label, customField.key, ...(customField.aliases || [])];

      for (const candidate of candidates) {
        const score = getSimilarityScore(normLabel, candidate);
        if (score > highestScore) {
          highestScore = score;
          bestKey = customKey;
        }
      }
    }
  }

  if (bestKey && highestScore >= threshold) {
    const value = getProfileValueByKey(profile, bestKey);
    return {
      fieldId: '',
      extractedLabel: fieldLabel,
      profileKey: bestKey,
      valueToFill: value,
      confidence: highestScore,
      matchSource: 'local',
    };
  }

  return {
    fieldId: '',
    extractedLabel: fieldLabel,
    profileKey: null,
    valueToFill: null,
    confidence: highestScore,
    matchSource: 'none',
  };
}

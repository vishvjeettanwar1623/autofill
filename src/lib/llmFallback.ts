import { LLMConfig, UserProfile, FieldMatchResult } from '../types/formbridge';

export interface LLMMappingResponse {
  field_label: string;
  profile_key: string | null;
  confidence: number;
}

/**
 * Builds standard system prompt and JSON payload for batch field matching
 */
function buildPrompt(unmatchedLabels: string[], profile: UserProfile): string {
  const profileKeys = [
    'personal.fullName',
    'personal.firstName',
    'personal.lastName',
    'personal.email',
    'personal.phone',
    'personal.address',
    'personal.city',
    'personal.state',
    'personal.zipCode',
    'personal.country',
    'professional.currentTitle',
    'professional.company',
    'professional.linkedIn',
    'professional.github',
    'professional.portfolio',
    'professional.yearsOfExperience',
    'professional.bio',
    'education.degree',
    'education.university',
    'education.graduationYear',
    'education.major',
  ];

  if (profile.customFields && profile.customFields.length > 0) {
    profile.customFields.forEach((cf) => {
      profileKeys.push(`custom.${cf.id} (${cf.label})`);
    });
  }

  return `You are FormBridge AI matching engine. Map web form field labels to user profile schema keys.

PROFILE KEYS AVAILABLE:
${profileKeys.map((k) => `- ${k}`).join('\n')}

UNMATCHED FORM LABELS TO MAP:
${unmatchedLabels.map((l) => `- "${l}"`).join('\n')}

Respond STRICTLY with a valid JSON array of objects without markdown formatting or code blocks:
[
  {
    "field_label": "Unmatched Label String",
    "profile_key": "matching.profile.key or null if no confident match",
    "confidence": 0.85
  }
]`;
}

/**
 * Calls Anthropic Claude API for field matching
 */
async function callClaudeAPI(prompt: string, apiKey: string, model: string): Promise<LLMMappingResponse[]> {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: model || 'claude-3-haiku-20240307',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Claude API error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const textContent = data.content?.[0]?.text || '';
  return parseJSONResponse(textContent);
}

/**
 * Calls Google Gemini API for field matching
 */
async function callGeminiAPI(prompt: string, apiKey: string, model: string): Promise<LLMMappingResponse[]> {
  const geminiModel = model || 'gemini-1.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  return parseJSONResponse(textContent);
}

/**
 * Calls OpenAI API for field matching
 */
async function callOpenAIAPI(prompt: string, apiKey: string, model: string): Promise<LLMMappingResponse[]> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model || 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.1,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenAI API error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const textContent = data.choices?.[0]?.message?.content || '';
  return parseJSONResponse(textContent);
}

/**
 * Extracts and parses JSON array from LLM string output
 */
function parseJSONResponse(rawText: string): LLMMappingResponse[] {
  try {
    const cleanText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleanText);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Failed to parse LLM JSON response:', rawText, e);
    return [];
  }
}

/**
 * Batched LLM Fallback Execution
 */
export async function matchUnmatchedFieldsWithLLM(
  unmatchedLabels: string[],
  profile: UserProfile,
  config: LLMConfig
): Promise<Record<string, { profileKey: string | null; confidence: number }>> {
  if (!config.apiKey || unmatchedLabels.length === 0) {
    return {};
  }

  const prompt = buildPrompt(unmatchedLabels, profile);
  let responses: LLMMappingResponse[] = [];

  try {
    if (config.provider === 'claude') {
      responses = await callClaudeAPI(prompt, config.apiKey, config.model);
    } else if (config.provider === 'gemini') {
      responses = await callGeminiAPI(prompt, config.apiKey, config.model);
    } else if (config.provider === 'openai') {
      responses = await callOpenAIAPI(prompt, config.apiKey, config.model);
    }
  } catch (error) {
    console.warn('[FormBridge] LLM fallback call failed, defaulting to local matches:', error);
    return {};
  }

  const result: Record<string, { profileKey: string | null; confidence: number }> = {};
  for (const resp of responses) {
    if (resp.field_label) {
      result[resp.field_label] = {
        profileKey: resp.profile_key,
        confidence: resp.confidence || 0.8,
      };
    }
  }

  return result;
}

import { UserProfile, DomainMappingCache, FormBridgeSettings } from '../types/formbridge';

const STORAGE_KEYS = {
  PROFILE: 'formbridge_user_profile',
  DOMAIN_CACHE: 'formbridge_domain_cache_',
  SETTINGS: 'formbridge_settings',
};

export const DEFAULT_PROFILE: UserProfile = {
  id: 'default-profile',
  updatedAt: new Date().toISOString(),
  personal: {
    fullName: 'Alex Vance',
    firstName: 'Alex',
    lastName: 'Vance',
    email: 'alex.vance@example.com',
    phone: '+1 (555) 234-5678',
    address: '742 Evergreen Terrace',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94107',
    country: 'United States',
  },
  professional: {
    currentTitle: 'Senior Full Stack Engineer',
    company: 'Antigravity Labs',
    linkedIn: 'https://linkedin.com/in/alexvance-dev',
    github: 'https://github.com/alexvance',
    portfolio: 'https://alexvance.dev',
    yearsOfExperience: '6',
    bio: 'Passionate software engineer crafting intuitive user experiences and resilient distributed backend systems.',
  },
  education: {
    degree: 'Bachelor of Science',
    university: 'Stanford University',
    graduationYear: '2020',
    major: 'Computer Science',
  },
  customFields: [
    {
      id: 'custom-1',
      label: 'Why do you want to join?',
      key: 'why_join',
      value: 'I love solving high-impact problems, building craft-quality products, and collaborating with fast-paced engineering teams.',
      aliases: ['why join', 'cover letter', 'motivation', 'why work here', 'statement of purpose']
    },
    {
      id: 'custom-2',
      label: 'Preferred Work Style',
      key: 'work_style',
      value: 'Hybrid or Remote with a bias toward async communication and deep work.',
      aliases: ['work preference', 'remote preference', 'work style']
    }
  ]
};

export const DEFAULT_SETTINGS: FormBridgeSettings = {
  llmConfig: {
    provider: 'gemini',
    apiKey: '',
    model: 'gemini-1.5-flash',
    confidenceThreshold: 0.7,
  },
  autoHighlightOnFill: true,
  highlightDurationMs: 3000,
  showFloatingBadge: true,
};

const isChromeStorageAvailable = (): boolean => {
  return typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local !== undefined;
};

export async function getProfile(): Promise<UserProfile> {
  if (isChromeStorageAvailable()) {
    return new Promise((resolve) => {
      chrome.storage.local.get([STORAGE_KEYS.PROFILE], (result) => {
        if (result[STORAGE_KEYS.PROFILE]) {
          resolve(result[STORAGE_KEYS.PROFILE] as UserProfile);
        } else {
          // Initialize with default
          saveProfile(DEFAULT_PROFILE);
          resolve(DEFAULT_PROFILE);
        }
      });
    });
  } else {
    const data = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (data) {
      try {
        return JSON.parse(data);
      } catch (e) {
        console.error('Failed to parse profile from localStorage', e);
      }
    }
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(DEFAULT_PROFILE));
    return DEFAULT_PROFILE;
  }
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  profile.updatedAt = new Date().toISOString();
  if (isChromeStorageAvailable()) {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [STORAGE_KEYS.PROFILE]: profile }, () => resolve());
    });
  } else {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  }
}

export async function getSettings(): Promise<FormBridgeSettings> {
  if (isChromeStorageAvailable()) {
    return new Promise((resolve) => {
      chrome.storage.local.get([STORAGE_KEYS.SETTINGS], (result) => {
        if (result[STORAGE_KEYS.SETTINGS]) {
          resolve({ ...DEFAULT_SETTINGS, ...result[STORAGE_KEYS.SETTINGS] });
        } else {
          resolve(DEFAULT_SETTINGS);
        }
      });
    });
  } else {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (data) {
      try {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
      } catch (e) {
        console.error('Failed to parse settings from localStorage', e);
      }
    }
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: FormBridgeSettings): Promise<void> {
  if (isChromeStorageAvailable()) {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [STORAGE_KEYS.SETTINGS]: settings }, () => resolve());
    });
  } else {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }
}

export async function getDomainMapping(hostname: string): Promise<DomainMappingCache | null> {
  const key = `${STORAGE_KEYS.DOMAIN_CACHE}${hostname}`;
  if (isChromeStorageAvailable()) {
    return new Promise((resolve) => {
      chrome.storage.local.get([key], (result) => {
        resolve((result[key] as DomainMappingCache) || null);
      });
    });
  } else {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  }
}

export async function saveDomainMapping(cache: DomainMappingCache): Promise<void> {
  const key = `${STORAGE_KEYS.DOMAIN_CACHE}${cache.hostname}`;
  if (isChromeStorageAvailable()) {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [key]: cache }, () => resolve());
    });
  } else {
    localStorage.setItem(key, JSON.stringify(cache));
  }
}

export async function getAllDomainMappings(): Promise<Record<string, DomainMappingCache>> {
  if (isChromeStorageAvailable()) {
    return new Promise((resolve) => {
      chrome.storage.local.get(null, (items) => {
        const result: Record<string, DomainMappingCache> = {};
        for (const [key, value] of Object.entries(items)) {
          if (key.startsWith(STORAGE_KEYS.DOMAIN_CACHE)) {
            const hostname = key.replace(STORAGE_KEYS.DOMAIN_CACHE, '');
            result[hostname] = value as DomainMappingCache;
          }
        }
        resolve(result);
      });
    });
  } else {
    const result: Record<string, DomainMappingCache> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(STORAGE_KEYS.DOMAIN_CACHE)) {
        const hostname = key.replace(STORAGE_KEYS.DOMAIN_CACHE, '');
        try {
          result[hostname] = JSON.parse(localStorage.getItem(key) || '');
        } catch (e) {
          // ignore parse errors
        }
      }
    }
    return result;
  }
}

export async function deleteDomainMapping(hostname: string): Promise<void> {
  const key = `${STORAGE_KEYS.DOMAIN_CACHE}${hostname}`;
  if (isChromeStorageAvailable()) {
    return new Promise((resolve) => {
      chrome.storage.local.remove([key], () => resolve());
    });
  } else {
    localStorage.removeItem(key);
  }
}

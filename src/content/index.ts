import { scanDOMForFields, setupMutationObserver } from './fieldDetector';
import { setElementValueSafely, applyReviewHighlight } from './formFiller';
import { matchFieldLocally, getProfileValueByKey } from '../lib/fuzzyMatcher';
import { matchUnmatchedFieldsWithLLM } from '../lib/llmFallback';
import { getProfile, getSettings, getDomainMapping, saveDomainMapping } from '../lib/storage';
import { UserProfile, FormBridgeSettings, DomainMappingCache } from '../types/formbridge';

let floatingBadgeEl: HTMLElement | null = null;
let currentProfile: UserProfile | null = null;
let currentSettings: FormBridgeSettings | null = null;

/**
 * Executes full matching and fill process on active page
 */
async function handleFillForm(): Promise<{ total: number; filled: number; details: any[] }> {
  currentProfile = await getProfile();
  currentSettings = await getSettings();
  const hostname = window.location.hostname;

  const { elements, fieldInfos } = scanDOMForFields();
  if (fieldInfos.length === 0) {
    return { total: 0, filled: 0, details: [] };
  }

  // Check saved domain mapping cache
  let domainCache: DomainMappingCache | null = await getDomainMapping(hostname);
  if (!domainCache) {
    domainCache = { hostname, mappings: {} };
  }

  const unmatchedLabels: string[] = [];
  const fieldMatches: Record<string, { profileKey: string; confidence: number; value: string; source: 'local' | 'llm' | 'cache' }> = {};

  // Pass 1: Local match or cache check
  for (const info of fieldInfos) {
    const cached = domainCache.mappings[info.extractedLabel];
    if (cached && cached.profileKey) {
      const val = getProfileValueByKey(currentProfile, cached.profileKey);
      if (val) {
        fieldMatches[info.id] = {
          profileKey: cached.profileKey,
          confidence: cached.confidence,
          value: val,
          source: 'cache',
        };
        continue;
      }
    }

    const localMatch = matchFieldLocally(info.extractedLabel, currentProfile, 0.65);
    if (localMatch.profileKey && localMatch.valueToFill) {
      fieldMatches[info.id] = {
        profileKey: localMatch.profileKey,
        confidence: localMatch.confidence,
        value: localMatch.valueToFill,
        source: 'local',
      };

      // Save to domain mapping cache
      domainCache.mappings[info.extractedLabel] = {
        profileKey: localMatch.profileKey,
        confidence: localMatch.confidence,
        updatedAt: new Date().toISOString(),
        source: 'local',
      };
    } else {
      unmatchedLabels.push(info.extractedLabel);
    }
  }

  // Pass 2: LLM Fallback for remaining unmatched labels
  if (unmatchedLabels.length > 0 && currentSettings.llmConfig.apiKey) {
    const llmResults = await matchUnmatchedFieldsWithLLM(unmatchedLabels, currentProfile, currentSettings.llmConfig);

    for (const info of fieldInfos) {
      if (!fieldMatches[info.id]) {
        const llmMatch = llmResults[info.extractedLabel];
        if (llmMatch && llmMatch.profileKey) {
          const val = getProfileValueByKey(currentProfile, llmMatch.profileKey);
          if (val) {
            fieldMatches[info.id] = {
              profileKey: llmMatch.profileKey,
              confidence: llmMatch.confidence,
              value: val,
              source: 'llm',
            };

            domainCache.mappings[info.extractedLabel] = {
              profileKey: llmMatch.profileKey,
              confidence: llmMatch.confidence,
              updatedAt: new Date().toISOString(),
              source: 'llm',
            };
          }
        }
      }
    }
  }

  // Save updated domain mapping cache
  await saveDomainMapping(domainCache);

  // Perform safe filling & dusty-red highlights
  let filledCount = 0;
  const details: any[] = [];

  elements.forEach((el) => {
    const formbridgeId = el.getAttribute('data-formbridge-id');
    if (formbridgeId && fieldMatches[formbridgeId]) {
      const match = fieldMatches[formbridgeId];
      const success = setElementValueSafely(el, match.value);
      if (success) {
        filledCount++;
        if (currentSettings?.autoHighlightOnFill) {
          applyReviewHighlight(el, currentSettings.highlightDurationMs || 3000);
        }
      }
      details.push({
        label: el.getAttribute('placeholder') || el.id || 'Field',
        profileKey: match.profileKey,
        success,
        source: match.source,
      });
    }
  });

  return { total: fieldInfos.length, filled: filledCount, details };
}

/**
 * Creates an unobtrusive floating page badge if fields are detected
 */
function updateFloatingBadge(fieldCount: number) {
  if (fieldCount === 0) {
    if (floatingBadgeEl) {
      floatingBadgeEl.remove();
      floatingBadgeEl = null;
    }
    return;
  }

  if (!floatingBadgeEl) {
    floatingBadgeEl = document.createElement('div');
    floatingBadgeEl.id = 'formbridge-floating-badge';
    floatingBadgeEl.style.cssText = `
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 999999;
      display: flex;
      align-items: center;
      gap: 10px;
      background: #121215;
      color: #f0f0f5;
      border: 1px solid #2e2e37;
      border-radius: 24px;
      padding: 8px 16px;
      font-family: 'DM Mono', monospace, sans-serif;
      font-size: 12px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
      cursor: pointer;
      user-select: none;
      transition: all 0.2s ease;
    `;

    floatingBadgeEl.innerHTML = `
      <span style="display:inline-block; width:8px; height:8px; border-radius:50%; background:#d93838; box-shadow: 0 0 8px #d93838;"></span>
      <span>FormBridge: <strong id="fb-badge-count">0</strong> fields</span>
      <button id="fb-badge-fill-btn" style="background:#d93838; color:#fff; border:none; border-radius:12px; padding:4px 10px; font-weight:600; cursor:pointer;">Autofill</button>
    `;

    document.body.appendChild(floatingBadgeEl);

    floatingBadgeEl.addEventListener('click', async (e) => {
      e.stopPropagation();
      const btn = document.getElementById('fb-badge-fill-btn');
      if (btn) btn.textContent = 'Filling...';
      const result = await handleFillForm();
      if (btn) btn.textContent = `Filled ${result.filled}/${result.total}!`;
      setTimeout(() => {
        if (btn) btn.textContent = 'Autofill';
      }, 2500);
    });
  }

  const countEl = document.getElementById('fb-badge-count');
  if (countEl) countEl.textContent = fieldCount.toString();
}

/**
 * Initializes content script runtime message listener and DOM mutation scanner
 */
async function initContentScript() {
  currentSettings = await getSettings();

  // Initial field scan
  const { fieldInfos } = scanDOMForFields();
  if (currentSettings.showFloatingBadge && fieldInfos.length > 0) {
    updateFloatingBadge(fieldInfos.length);
  }

  // Setup DOM Mutation Observer for async SPA pages
  setupMutationObserver(() => {
    const res = scanDOMForFields();
    if (currentSettings?.showFloatingBadge && res.fieldInfos.length > 0) {
      updateFloatingBadge(res.fieldInfos.length);
    }
  });

  // Listen for popup & background extension commands
  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (message.type === 'DETECT_FIELDS') {
        const { fieldInfos } = scanDOMForFields();
        sendResponse({ success: true, data: { count: fieldInfos.length, fields: fieldInfos } });
      } else if (message.type === 'FILL_FORM') {
        handleFillForm().then((res) => {
          sendResponse({ success: true, data: res });
        });
        return true; // async chrome response
      }
    });
  }
}

// Run content script initialization
initContentScript();

import { extractLabelForElement } from './labelExtractor';
import { DetectedFieldInfo } from '../types/formbridge';

/**
 * Checks whether an element is visible and interactive in the layout
 */
function isElementVisible(el: HTMLElement): boolean {
  if (!el || !el.isConnected) return false;
  if (el.offsetWidth === 0 && el.offsetHeight === 0 && !el.getClientRects().length) return false;

  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;

  return true;
}

/**
 * Generates a unique CSS selector for a target element
 */

function generateUniqueSelector(el: HTMLElement, index: number): string {
  if (el.id) {
    return `#${CSS.escape(el.id)}`;
  }
  const name = el.getAttribute('name');
  if (name) {
    return `${el.tagName.toLowerCase()}[name="${CSS.escape(name)}"]`;
  }
  return `${el.tagName.toLowerCase()}:nth-of-type(${index + 1})`;
}

/**
 * Scans the current DOM for fillable fields
 */
export function scanDOMForFields(): { elements: HTMLElement[]; fieldInfos: DetectedFieldInfo[] } {
  const query = 'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="image"]), textarea, select, [contenteditable="true"]';
  const rawNodes = Array.from(document.querySelectorAll<HTMLElement>(query));

  const elements: HTMLElement[] = [];
  const fieldInfos: DetectedFieldInfo[] = [];

  rawNodes.forEach((node, index) => {
    if (!isElementVisible(node)) return;

    const inputType = (node.getAttribute('type') || node.tagName.toLowerCase()).toLowerCase();
    if (['checkbox', 'radio', 'file'].includes(inputType)) {
      // Ignore radio / file fields for basic text autofill in v1
      return;
    }

    const extractedLabel = extractLabelForElement(node);
    const selector = generateUniqueSelector(node, index);
    const fieldId = `fb-field-${index}-${Date.now()}`;

    // Tag node with temporary data attribute for direct retrieval
    node.setAttribute('data-formbridge-id', fieldId);

    const isFilled = node instanceof HTMLInputElement || node instanceof HTMLTextAreaElement
      ? Boolean(node.value && node.value.trim().length > 0)
      : Boolean(node.textContent && node.textContent.trim().length > 0);

    elements.push(node);
    fieldInfos.push({
      id: fieldId,
      selector,
      tagName: node.tagName.toLowerCase(),
      inputType,
      extractedLabel: extractedLabel || `Field ${index + 1}`,
      nameAttr: node.getAttribute('name') || '',
      idAttr: node.id || '',
      placeholder: node.getAttribute('placeholder') || '',
      ariaLabel: node.getAttribute('aria-label') || '',
      isFilled,
    });
  });

  return { elements, fieldInfos };
}

/**
 * Observes dynamic form changes (e.g., Google Forms / Typeform rendering steps)
 */
export function setupMutationObserver(onFieldsChanged: () => void): () => void {
  let timer: any = null;

  const observer = new MutationObserver(() => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      onFieldsChanged();
    }, 300);
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  return () => {
    if (timer) clearTimeout(timer);
    observer.disconnect();
  };
}

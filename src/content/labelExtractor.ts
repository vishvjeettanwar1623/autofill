/**
 * Priority-based Label Extractor for DOM elements
 * Works across standard forms, Google Forms, Typeform, and custom SPA components
 */
export function extractLabelForElement(element: HTMLElement): string {
  if (!element) return '';

  // Strategy 1: Explicit <label for="elementId">
  if (element.id) {
    const explicitLabel = document.querySelector(`label[for="${CSS.escape(element.id)}"]`);
    if (explicitLabel && explicitLabel.textContent) {
      const cleanText = cleanLabelText(explicitLabel.textContent);
      if (cleanText) return cleanText;
    }
  }

  // Strategy 2: Ancestor <label> wrapper
  const parentLabel = element.closest('label');
  if (parentLabel && parentLabel.textContent) {
    const cleanText = cleanLabelText(parentLabel.textContent);
    if (cleanText) return cleanText;
  }

  // Strategy 3: ARIA label attributes
  const ariaLabel = element.getAttribute('aria-label');
  if (ariaLabel) {
    const cleanText = cleanLabelText(ariaLabel);
    if (cleanText) return cleanText;
  }

  const ariaLabelledBy = element.getAttribute('aria-labelledby');
  if (ariaLabelledBy) {
    const ids = ariaLabelledBy.split(' ');
    const labels = ids
      .map((id) => document.getElementById(id)?.textContent || '')
      .filter(Boolean)
      .join(' ');
    if (labels) {
      const cleanText = cleanLabelText(labels);
      if (cleanText) return cleanText;
    }
  }

  // Strategy 4: Placeholder or Title attributes
  const placeholder = element.getAttribute('placeholder');
  if (placeholder) {
    const cleanText = cleanLabelText(placeholder);
    if (cleanText) return cleanText;
  }

  const title = element.getAttribute('title');
  if (title) {
    const cleanText = cleanLabelText(title);
    if (cleanText) return cleanText;
  }

  // Strategy 5: Google Forms & Typeform container / preceding text node strategy
  const container = element.closest('[role="listitem"], .freebirdFormviewerComponentsQuestionBaseRoot, .form-group, fieldset, tr, .field, div[class*="question"], div[class*="field"]');
  if (container) {
    // Find heading or label-like spans/divs inside the container
    const headerEl = container.querySelector('[role="heading"], .freebirdFormviewerComponentsQuestionBaseHeaderTitle, legend, label, h1, h2, h3, h4, .title, [class*="label"], [class*="title"]');
    if (headerEl && headerEl !== element && headerEl.textContent) {
      const cleanText = cleanLabelText(headerEl.textContent);
      if (cleanText) return cleanText;
    }
  }

  // Strategy 6: Preceding sibling or parent text node
  let prevEl = element.previousElementSibling;
  while (prevEl) {
    if (prevEl.textContent && prevEl.textContent.trim().length > 0 && prevEl.textContent.trim().length < 100) {
      const cleanText = cleanLabelText(prevEl.textContent);
      if (cleanText) return cleanText;
    }
    prevEl = prevEl.previousElementSibling;
  }

  // Strategy 7: Fallback to 'name' or 'id' attribute formatted humanly
  const nameAttr = element.getAttribute('name') || '';
  if (nameAttr) {
    const humanName = nameAttr.replace(/[-_]/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2');
    return cleanLabelText(humanName);
  }

  const idAttr = element.id || '';
  if (idAttr) {
    const humanId = idAttr.replace(/[-_]/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2');
    return cleanLabelText(humanId);
  }

  return '';
}

/**
 * Cleans label text by removing redundant whitespace, asterisks, and noise
 */
function cleanLabelText(text: string): string {
  if (!text) return '';
  return text
    .replace(/\s+/g, ' ')
    .replace(/^[*:\s]+|[*:\s]+$/g, '')
    .trim();
}

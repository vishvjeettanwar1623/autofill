/**
 * React & Angular compatible safe form field filler with review highlights
 */

/**
 * Safely sets value on HTMLInputElement, HTMLTextAreaElement, or HTMLSelectElement
 * bypassing React / Vue / Angular internal property value shadow traps.
 */
export function setElementValueSafely(element: HTMLElement, value: string): boolean {
  if (!element || value === null || value === undefined) return false;

  try {
    if (element instanceof HTMLInputElement) {
      const prototype = window.HTMLInputElement.prototype;
      const descriptor = Object.getOwnPropertyDescriptor(prototype, 'value');
      const setter = descriptor?.set;

      if (setter) {
        setter.call(element, value);
      } else {
        element.value = value;
      }

      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
      element.dispatchEvent(new Event('blur', { bubbles: true }));
      return true;
    }

    if (element instanceof HTMLTextAreaElement) {
      const prototype = window.HTMLTextAreaElement.prototype;
      const descriptor = Object.getOwnPropertyDescriptor(prototype, 'value');
      const setter = descriptor?.set;

      if (setter) {
        setter.call(element, value);
      } else {
        element.value = value;
      }

      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
      element.dispatchEvent(new Event('blur', { bubbles: true }));
      return true;
    }

    if (element instanceof HTMLSelectElement) {
      const options = Array.from(element.options);
      const normVal = value.toLowerCase().trim();

      // Find best matching option
      let targetOption = options.find(opt => opt.value.toLowerCase().trim() === normVal || opt.text.toLowerCase().trim() === normVal);
      if (!targetOption) {
        targetOption = options.find(opt => opt.value.toLowerCase().includes(normVal) || opt.text.toLowerCase().includes(normVal));
      }

      if (targetOption) {
        const prototype = window.HTMLSelectElement.prototype;
        const descriptor = Object.getOwnPropertyDescriptor(prototype, 'value');
        const setter = descriptor?.set;

        if (setter) {
          setter.call(element, targetOption.value);
        } else {
          element.value = targetOption.value;
        }

        element.dispatchEvent(new Event('change', { bubbles: true }));
        element.dispatchEvent(new Event('blur', { bubbles: true }));
        return true;
      }
      return false;
    }

    if (element.getAttribute('contenteditable') === 'true') {
      element.textContent = value;
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('blur', { bubbles: true }));
      return true;
    }

    return false;
  } catch (error) {
    console.error('[FormBridge] Error setting element value:', error);
    return false;
  }
}

/**
 * Applies subtle dusty red outline highlight to touched elements for visual review
 */
export function applyReviewHighlight(element: HTMLElement, durationMs: number = 3000): void {
  if (!element) return;

  const originalOutline = element.style.outline;
  const originalBoxShadow = element.style.boxShadow;
  const originalTransition = element.style.transition;

  element.style.transition = 'outline 0.3s ease, box-shadow 0.3s ease';
  element.style.outline = '2px solid #d93838';
  element.style.boxShadow = '0 0 12px 2px rgba(217, 56, 56, 0.4)';

  setTimeout(() => {
    element.style.outline = originalOutline;
    element.style.boxShadow = originalBoxShadow;
    setTimeout(() => {
      element.style.transition = originalTransition;
    }, 300);
  }, durationMs);
}

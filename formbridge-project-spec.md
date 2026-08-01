# FormBridge — Universal Form Autofill

> Bridges the gap between the info you already have and the forms that keep asking for it again. A browser extension that reads any form (Google Forms, Typeform, plain HTML), matches its fields to your saved profile, and fills it in — with a review pass before anything is submitted.

*(Working name — swap freely if something better comes to mind.)*

---

## 1. Problem

Repetitive personal/professional info (name, email, phone, education, links, boilerplate answers) has to be re-typed into every new form, regardless of platform. Forms differ wildly in structure — real `<label>` tags, ARIA-only labels, placeholder-only labels, or just floating text near an input — so naive autofill (browser's native one, or simple name-matching) breaks constantly.

## 2. Goal

A Chrome extension that:
1. Detects fields on any form page, however they're labeled.
2. Matches each field to the right value in your saved profile.
3. Fills it in safely (works with React-controlled inputs, not just native HTML).
4. Lets you review before submitting — never auto-submits.
5. Gets faster/smarter per-domain the more you use it.

## 3. Architecture

```
┌─────────────────────────────────────────────┐
│  Popup (React)                               │
│  — manage profile fields                     │
│  — view/edit per-domain mappings             │
│  — trigger "Fill this form"                  │
└───────────────┬───────────────────────────────┘
                │ chrome.storage
┌───────────────▼───────────────────────────────┐
│  Background service worker                    │
│  — owns profile + domain-mapping cache         │
│  — calls LLM for low-confidence field matches  │
└───────────────┬───────────────────────────────┘
                │ messaging
┌───────────────▼───────────────────────────────┐
│  Content script                                │
│  — MutationObserver field detection            │
│  — label extraction                            │
│  — local fuzzy match → LLM fallback            │
│  — native-setter based fill + input events      │
└─────────────────────────────────────────────────┘
```

### 3.1 Field detection (content script)
- Scan for `input`, `textarea`, `select`, `[contenteditable]`.
- `MutationObserver` on the document body — Google Forms and Typeform render fields asynchronously as you scroll/step through.
- Label extraction priority: `<label for>` → `aria-label` / `aria-labelledby` → `placeholder` → nearest preceding text node within the same form block.

### 3.2 Matching engine
- **Pass 1 (local, instant, free):** fuzzy string match (Jaro-Winkler or similar) between extracted label and profile field names/aliases.
- **Pass 2 (LLM fallback):** for labels below a confidence threshold, batch them into a single call — send all unmatched labels + the profile schema, ask for a strict JSON mapping `{ field_label: profile_key | null }` with confidence scores. One call per unfamiliar form, not per field.
- Cache the resolved mapping per domain (`chrome.storage.local`, keyed by hostname + form fingerprint) so repeat visits skip the LLM call entirely.

### 3.3 Fill mechanism
React-controlled inputs (Google Forms, Typeform) ignore direct `.value =` assignment. Use the native setter + dispatch a real event:
```js
const setter = Object.getOwnPropertyDescriptor(
  window.HTMLInputElement.prototype, 'value'
).set;
setter.call(inputEl, value);
inputEl.dispatchEvent(new Event('input', { bubbles: true }));
```
Same pattern needed for `textarea`; `select` needs a `change` event instead.

### 3.4 Review step
After fill, highlight touched fields (subtle outline) so it's obvious what was auto-filled vs. left blank. Nothing submits automatically — you always hit the form's own submit button.

## 4. Tech stack

| Layer | Choice |
|---|---|
| Extension framework | WXT + React + TypeScript |
| Storage | `chrome.storage.local` (v1) — optional sync backend later |
| Styling | Tailwind |
| Matching | Local fuzzy match (`fastest-levenshtein` or similar) + LLM fallback via Claude API |
| Manifest | MV3 |

## 5. UI / Design direction

Follows the established system — dark, minimal, hand-crafted, no generic AI-tool look:

- **Palette:** Sumi-e Ink Wash Dark base, dusty red as the single accent (used sparingly — active states, the fill button, confidence-warning indicators)
- **Typography:** DM Mono for labels/data/field keys, Inter for body copy
- **Texture:** subtle grain overlay on the popup background, no gradients, no badge walls, no glassmorphism
- **Popup layout:**
  - Compact profile list — field name (DM Mono) + value, editable inline, no modal-heavy flows
  - A single primary action: "Fill this form" — dusty red, the only saturated element on screen
  - Per-domain mapping view is secondary/collapsed by default — power-user surface, not the first thing you see
- **On-page fill indicator:** thin dusty-red outline on filled fields, fades after a few seconds — signals "this was touched" without being loud
- **Empty/first-run state:** hand-drawn feel prompt to build your profile — consistent with the rest of the portfolio's illustrated, non-generic tone rather than a stock onboarding checklist

## 6. MVP scope (v1)

- [ ] Profile CRUD in popup (name, email, phone, address, education, links, freeform Q&A pairs)
- [ ] Content script field detection + label extraction
- [ ] Local fuzzy matching pass
- [ ] LLM fallback matching (single batched call per new form)
- [ ] Native-setter fill + event dispatch
- [ ] Per-domain mapping cache
- [ ] Fill-review highlight, no auto-submit

## 7. Post-MVP

- Manual mapping override UI (correct a bad match, it's remembered)
- Multi-profile support (e.g. personal vs. professional)
- Sync backend for cross-device profile access
- Support for file-upload fields (attach a stored resume/PDF automatically)

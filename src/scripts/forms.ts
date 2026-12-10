// Shared form plumbing. Payload shapes, tags and GHL field IDs match the live site exactly.
declare const clicky: { goal?: (n: string) => void; log?: (h: string, t: string) => void } | undefined;
declare function gtag(...args: unknown[]): void;

export interface LeadPayload {
  first_name: string;
  last_name?: string;
  email: string;
  phone?: string;
  companyName?: string;
  source: string;
  tags: string[];
  customFields: { id: string; field_value: string }[];
}

export async function postJSON(url: string, body: unknown): Promise<{ success?: boolean }> {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return res.json();
}

export function trackClicky(goal: string, hash: string) {
  try {
    if (typeof clicky !== 'undefined') {
      if (typeof clicky.goal === 'function') clicky.goal(goal);
      if (typeof clicky.log === 'function') clicky.log(hash, goal);
    }
  } catch { /* analytics must never break the form */ }
}

export function trackGA(event: string, params: Record<string, string>) {
  try { gtag('event', event, params); } catch { /* ignore */ }
}

interface WireOptions {
  form: HTMLFormElement;
  button: HTMLButtonElement;
  success: HTMLElement;
  error: HTMLElement;
  busyLabel: string;
  missingMessage: string;
  failMessage: string;
  build: (form: HTMLFormElement) => LeadPayload | null;
  onSuccess?: () => void;
}

/** Wires a form to POST /api/submit with the live site's success/error behavior. */
export function wireLeadForm(o: WireOptions) {
  const idle = o.button.textContent ?? '';
  const show = (el: HTMLElement, msg?: string) => { if (msg) el.textContent = msg; el.classList.add('is-visible'); };
  const reset = () => { o.button.disabled = false; o.button.textContent = idle; };

  o.form.addEventListener('submit', async (e) => {
    e.preventDefault();
    o.error.classList.remove('is-visible');
    o.success.classList.remove('is-visible');
    o.button.disabled = true;
    o.button.textContent = o.busyLabel;

    const payload = o.build(o.form);
    if (!payload) { show(o.error, o.missingMessage); reset(); return; }

    try {
      const result = await postJSON('/api/submit', payload);
      if (result.success) {
        o.form.hidden = true;
        show(o.success);
        o.success.focus();
        o.onSuccess?.();
      } else {
        show(o.error, o.failMessage);
        reset();
      }
    } catch {
      show(o.error, 'Connection error. Please try again in a moment.');
      reset();
    }
  });
}

export const val = (form: HTMLFormElement, name: string) =>
  ((form.elements.namedItem(name) as HTMLInputElement | null)?.value ?? '').trim();

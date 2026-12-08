// Shared by the search dialog, catalogue filters and enquiry form.
import { cities } from '../data/site';
export const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD, local time

/** Inclusive length of a valid date range, else 0. */
export const rangeDays = (from: string, to: string) =>
  from && to && to >= from && from >= today() ? Math.round((Date.parse(to) - Date.parse(from)) / 864e5) + 1 : 0;

export type Criteria = { q: string; destination: string; origin: string; days: number };
export type Record_ = { text: string; regions: string; origin: string; length: number };

/** Dates hide only tours known to be longer than the trip; flexible and unpublished lengths stay. */
export const matches = (r: Record_, c: Criteria) =>
  (!c.q || r.text.toLowerCase().includes(c.q.toLowerCase())) &&
  (!c.destination || r.regions.split(' ').includes(c.destination)) &&
  (!c.origin || r.origin === c.origin) &&
  (!c.days || !r.length || r.length <= c.days);

/** Date rules, then inline messages. Returns the invalid fields. */
export function validate(form: HTMLFormElement, requireBothDates: boolean) {
  const from = form.elements.namedItem('from') as HTMLInputElement;
  const to = form.elements.namedItem('to') as HTMLInputElement;
  from.min = today();
  to.min = from.value || today();
  from.setCustomValidity(
    from.value && from.value < today() ? 'Start date cannot be in the past.'
      : !from.value && to.value ? 'Add a start date.' : '');
  to.setCustomValidity(
    to.value && from.value && to.value < from.value ? 'End date cannot be before the start date.'
      : to.value && to.value < today() ? 'End date cannot be in the past.'
      : requireBothDates && from.value && !to.value ? 'Add an end date.' : '');

  const fields = [...form.querySelectorAll<HTMLInputElement>('input, select, textarea')];
  return fields.filter((el) => {
    // A half-typed date reports an empty value with badInput set.
    const message = el.disabled || el.validity.valid ? ''
      : el.validity.badInput && el.type === 'date' ? 'Enter a complete date.'
      : el.validity.customError ? el.validationMessage : el.dataset.error ?? el.validationMessage;
    el.id ||= `f-${Math.random().toString(36).slice(2, 8)}`;
    let note = form.querySelector(`#${el.id}-error`);
    if (!note && message) {
      note = Object.assign(document.createElement('span'), { id: `${el.id}-error`, className: 'error' });
      el.after(note);
    }
    if (note) note.textContent = message;
    el.setAttribute('aria-invalid', String(!!message));
    if (message) el.setAttribute('aria-describedby', `${el.id}-error`);
    else el.removeAttribute('aria-describedby');
    return !!message;
  });
}

/** Catalogue address for a search: destination in the path, no empty parameters. */
export function searchUrl(fields: Iterable<[string, FormDataEntryValue]>) {
  let path = '/tour-packages/';
  const query = new URLSearchParams();
  for (const [name, value] of fields) {
    if (!value) continue;
    // Only known ids become a path, so a mistyped one cannot lead to a missing page.
    if (name === 'destination' && /^(golden-triangle|himachal|kashmir|kerala|sri-lanka|south-india)$/.test(String(value))) path += `${value}/`;
    else query.append(name, String(value));
  }
  return query.size ? `${path}?${query}` : path;
}

/** Searched dates and city go into the unsent enquiry draft (see EnquiryForm), so its fields start filled. */
export function rememberSearch(from: string, to: string, origin: string) {
  const found = {
    ...(rangeDays(from, to) && { from, to, flexible: false }),
    ...(origin && { pickup: cities.find((c) => c.toLowerCase() === origin) }),
  };
  if (!Object.keys(found).length) return;
  try {
    localStorage.setItem('ttp-enquiry', JSON.stringify({ ...JSON.parse(localStorage.getItem('ttp-enquiry') ?? '{}'), ...found }));
  } catch {}
}

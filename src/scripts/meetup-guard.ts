// Stale-date guard. Pages are built from meetup-events.json, but a static build can outlive a date.
// On load, drop any date card or banner text whose date is before today in Central time,
// so visitors never see a past meetup as "Next" even if nobody has rebuilt yet.
export function todayCentral(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

export function hidePastMeetupCards() {
  const today = todayCentral();
  const cards = Array.from(document.querySelectorAll<HTMLElement>('.date-card[data-date]'));
  const live = cards.filter((c) => {
    if ((c.dataset.date ?? '') < today) {
      c.remove();
      return false;
    }
    return true;
  });
  if (live.length === cards.length) return;

  document.querySelectorAll('.date-card .next-badge').forEach((b) => b.remove());
  cards.forEach((c) => c.classList.replace('border-teal', 'border-gray-200'));
  const first = live[0];
  if (first) {
    first.classList.replace('border-gray-200', 'border-teal');
    const badge = document.createElement('span');
    badge.className = 'next-badge shrink-0 rounded-full bg-teal px-2.5 py-0.5 text-xs font-bold tracking-wide text-ink uppercase';
    badge.textContent = 'Next up';
    first.appendChild(badge);
  } else {
    document.querySelector('[data-meetup="no-dates"]')?.classList.remove('hidden');
  }
}

interface BannerItem { date: string; text: string }

export function refreshBanner() {
  const el = document.querySelector<HTMLElement>('[data-meetup="banner"]');
  const textEl = el?.querySelector<HTMLElement>('[data-meetup="banner-text"] [data-slot]');
  if (!el || !textEl) return;
  let items: BannerItem[] = [];
  try { items = JSON.parse(el.dataset.upcoming ?? '[]'); } catch { return; }
  const today = todayCentral();
  const next = items.find((i) => i.date >= today);
  textEl.textContent = next ? next.text : 'Next date coming soon.';
}

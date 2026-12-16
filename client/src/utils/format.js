// Dates such as a deadline are calendar dates. The API stores "2026-12-18"
// as midnight UTC, so they are read and shown in UTC to avoid shifting a day.

const DAY_MS = 24 * 60 * 60 * 1000;

export function formatDate(isoDate) {
  if (!isoDate) return '—';
  return new Date(isoDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

// "2026-12-18T00:00:00.000Z" -> "2026-12-18", the format <input type="date"> needs.
export function toDateInput(isoDate) {
  return isoDate ? isoDate.slice(0, 10) : '';
}

// Whole days from today (in the user's own calendar) to the given date.
export function daysUntil(isoDate) {
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const d = new Date(isoDate);
  const target = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  return Math.round((target - today) / DAY_MS);
}

// A short label and a colour tone for a deadline, e.g. { text: 'in 3 days', tone: 'soon' }.
export function describeDeadline(isoDate, status) {
  if (!isoDate) return null;
  if (status === 'Offer' || status === 'Rejected') return { text: formatDate(isoDate), tone: 'muted' };

  const days = daysUntil(isoDate);
  if (days < 0) return { text: `${-days} day${days === -1 ? '' : 's'} overdue`, tone: 'overdue' };
  if (days === 0) return { text: 'Due today', tone: 'overdue' };
  if (days === 1) return { text: 'Due tomorrow', tone: 'soon' };
  if (days <= 7) return { text: `in ${days} days`, tone: 'soon' };
  return { text: formatDate(isoDate), tone: 'normal' };
}

export function formatStipend(amount) {
  if (amount === null || amount === undefined) return '—';
  return `₹${Number(amount).toLocaleString('en-IN')}/mo`;
}

// All dates are stored as local 'YYYY-MM-DD' strings (no time zones to get wrong).
const pad = (n) => String(n).padStart(2, '0');

export const toISODate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayISO = () => toISODate(new Date());
export const fromISODate = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const daysAgoISO = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return toISODate(d);
};

const fmt = (d, opts) => new Intl.DateTimeFormat('en-PH', opts).format(d);

export const formatLong = (iso) => fmt(fromISODate(iso), { weekday: 'short', month: 'short', day: 'numeric' });
export const formatMonth = (iso) => fmt(fromISODate(iso), { month: 'long', year: 'numeric' });

export function dayHeading(iso) {
  if (iso === todayISO()) return 'Today';
  if (iso === daysAgoISO(1)) return 'Yesterday';
  return formatLong(iso);
}

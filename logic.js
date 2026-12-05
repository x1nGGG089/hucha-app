// Money in cents, dates as local 'YYYY-MM-DD' strings (they compare correctly as text).
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseDate(s); d.setDate(d.getDate() + n); return ymd(d); };
const daysBetween = (a, b) => Math.round((parseDate(b) - parseDate(a)) / 864e5); // round absorbs DST hours
// Payday 31 in a 30-day month (or February) falls on the month's last day.
const paydayIn = (y, m, payday) => ymd(new Date(y, m, Math.min(payday, new Date(y, m + 1, 0).getDate())));

// Pay period containing `date`: from the last payday (inclusive) to the next one (exclusive).
function periodOf(date, payday) {
  const d = parseDate(date);
  let y = d.getFullYear(), m = d.getMonth();
  let start = paydayIn(y, m, payday);
  if (date < start) { m--; if (m < 0) { m = 11; y--; } start = paydayIn(y, m, payday); }
  const next = paydayIn(m === 11 ? y + 1 : y, (m + 1) % 12, payday);
  return { start, next, days: daysBetween(start, next) };
}

const quota = (s, date) => s.amount / periodOf(date, s.payday).days;

const dailySpent = (s, date) =>
  s.expenses.filter(e => e.type === 'daily' && e.date === date).reduce((a, e) => a + e.amount, 0);

// Piggy balance: base + leftover of every finished day before `daysUntil`
// - piggy expenses dated before `piggyUntil`. Only counts from s.startDate (settings snapshot).
function piggyAt(s, daysUntil, piggyUntil) {
  let bal = s.piggyBase;
  const daily = {};
  for (const e of s.expenses) {
    if (e.date < s.startDate) continue;
    if (e.type === 'daily') daily[e.date] = (daily[e.date] || 0) + e.amount;
    else if (e.date < piggyUntil) bal -= e.amount;
  }
  for (let d = s.startDate; d < daysUntil; d = addDays(d, 1)) bal += quota(s, d) - (daily[d] || 0);
  return bal;
}

// Today is still open: its leftover only lands in the piggy tomorrow, but piggy spends count now.
const piggyNow = (s, today) => piggyAt(s, today, addDays(today, 1));

// Streak day changes at midnight peninsular Spain time, wherever the phone is. en-CA formats as YYYY-MM-DD.
const madridToday = (now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(now);

// Opening the app: same day keeps it, the day after adds one, any gap restarts at 1.
function nextStreak(streak, lastDay, today) {
  if (lastDay === today) return streak;
  return lastDay && addDays(lastDay, 1) === today ? streak + 1 : 1;
}

if (typeof module !== 'undefined') module.exports = { ymd, addDays, daysBetween, periodOf, quota, dailySpent, piggyAt, piggyNow, madridToday, nextStreak };

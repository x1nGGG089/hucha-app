// Run: node test.js
const assert = require('assert');
const L = require('./logic.js');
const near = (a, b) => assert.ok(Math.abs(a - b) < 0.01, `${a} != ${b}`);

assert.deepStrictEqual(L.periodOf('2026-11-14', 1), { start: '2026-11-01', next: '2026-12-01', days: 30 });
assert.deepStrictEqual(L.periodOf('2026-11-14', 25), { start: '2026-10-25', next: '2026-11-25', days: 31 });
assert.deepStrictEqual(L.periodOf('2026-12-30', 28), { start: '2026-12-28', next: '2027-01-28', days: 31 });
assert.deepStrictEqual(L.periodOf('2026-02-27', 31), { start: '2026-01-31', next: '2026-02-28', days: 28 });
assert.deepStrictEqual(L.periodOf('2026-02-28', 31), { start: '2026-02-28', next: '2026-03-31', days: 31 });
assert.strictEqual(L.periodOf('2026-03-29', 1).days, 31); // DST change in Spain

const s = { amount: 20000, payday: 1, startDate: '2026-11-01', piggyBase: 0, expenses: [
  { date: '2026-11-01', amount: 400, type: 'daily' },   // 4 € of 6,67 € -> +2,67
  { date: '2026-11-02', amount: 100, type: 'piggy' },   // capricho 1 €
] };
near(L.quota(s, '2026-11-05'), 666.67);
near(L.piggyNow(s, '2026-11-02'), 166.67);            // today not closed yet, piggy spend counts
s.expenses.push({ date: '2026-11-02', amount: 1000, type: 'daily' }); // 10 € -> -3,33
near(L.piggyNow(s, '2026-11-03'), 166.67 + 666.67 - 1000); // negative allowed
near(L.piggyNow(s, '2026-11-03'), -166.67);
near(L.piggyAt(s, '2026-12-01', '2026-12-01'), 20000 - 1400 - 100); // full period, no other spends

// Streak
assert.strictEqual(L.nextStreak(0, undefined, '2026-12-05'), 1);   // first open
assert.strictEqual(L.nextStreak(4, '2026-12-05', '2026-12-05'), 4); // same day
assert.strictEqual(L.nextStreak(4, '2026-12-04', '2026-12-05'), 5); // next day
assert.strictEqual(L.nextStreak(4, '2026-12-03', '2026-12-05'), 1); // missed a day
assert.strictEqual(L.nextStreak(9, '2026-12-31', '2027-01-01'), 10); // year change
// 23:30 UTC on 5 Dec is already 6 Dec in Madrid (UTC+1), but still 5 Dec in Canarias.
assert.strictEqual(L.madridToday(new Date('2026-12-05T23:30:00Z')), '2026-12-06');
assert.strictEqual(L.madridToday(new Date('2026-07-05T22:30:00Z')), '2026-07-06'); // summer UTC+2

console.log('OK');

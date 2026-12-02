const assert = require('node:assert/strict');
const test = require('node:test');

const HOURS_PER_DAY = 9;
const iso = (value) => new Date(`${value}T00:00:00Z`);
const daysInclusive = (start, end) => Math.floor((iso(end) - iso(start)) / 86400000) + 1;
const clampEnd = (end, today) => end > today ? today : end;
const scheduledHours = (start, end, units, today = end) => {
  const effectiveEnd = clampEnd(end, today);
  return effectiveEnd < start ? 0 : daysInclusive(start, effectiveEnd) * units * HOURS_PER_DAY;
};
const kpi = (scheduled, downtimes) => {
  const downtime = downtimes.reduce((total, value) => total + value, 0);
  const failures = downtimes.length;
  const uptime = Math.max(scheduled - downtime, 0);
  return {
    availability: scheduled ? ((scheduled - downtime) / scheduled) * 100 : 0,
    mtbf: failures ? uptime / failures : 0,
    mttr: failures ? downtime / failures : 0,
    totalDowntime: downtime,
    failures,
    uptime,
  };
};

test('scheduled hours uses 9 total hours per unit per calendar day, inclusive', () => {
  assert.equal(scheduledHours('2026-01-10', '2026-01-10', 2), 18);
  assert.equal(scheduledHours('2026-01-10', '2026-01-12', 2), 54);
});

test('future end is capped at today and invalid range is zero', () => {
  assert.equal(scheduledHours('2026-01-10', '2026-01-20', 1, '2026-01-12'), 27);
  assert.equal(scheduledHours('2026-01-20', '2026-01-10', 1, '2026-01-20'), 0);
});

test('ranges crossing month and year boundaries count both endpoints', () => {
  assert.equal(scheduledHours('2026-01-31', '2026-02-02', 1), 27);
  assert.equal(scheduledHours('2026-12-31', '2027-01-01', 3), 54);
});

test('KPI formulas stay consistent for filtered incidents', () => {
  const result = kpi(270, [4, 6]);
  assert.equal(result.totalDowntime, 10);
  assert.equal(result.failures, 2);
  assert.equal(result.uptime, 260);
  assert.equal(result.availability, (260 / 270) * 100);
  assert.equal(result.mtbf, 130);
  assert.equal(result.mttr, 5);
});

test('empty period handles zero failures and no downtime', () => {
  const result = kpi(90, []);
  assert.equal(result.totalDowntime, 0);
  assert.equal(result.failures, 0);
  assert.equal(result.mttr, 0);
  assert.equal(result.availability, 100);
});

test('area and category filters use same unit and incident scope', () => {
  const machines = [
    { area: 'A', category: 'C1', units: 2, downtime: 3 },
    { area: 'A', category: 'C2', units: 1, downtime: 4 },
    { area: 'B', category: 'C1', units: 5, downtime: 8 },
  ];
  const selected = machines.filter((machine) => machine.area === 'A' && machine.category === 'C1');
  assert.equal(selected.reduce((sum, machine) => sum + machine.units, 0), 2);
  assert.equal(selected.reduce((sum, machine) => sum + machine.downtime, 0), 3);
});

test('preset windows are inclusive and end today', () => {
  const today = '2026-12-01';
  assert.equal(scheduledHours('2026-11-25', today, 1, today), 63);
  assert.equal(scheduledHours('2026-11-02', today, 1, today), 270);
  assert.equal(scheduledHours('2026-12-01', today, 1, today), 9);
});

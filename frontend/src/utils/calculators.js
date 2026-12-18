// Pure calculations shared by the guided UI and boundary tests.
export function number(value, label, min = 0, max = Number.MAX_VALUE) {
  if (String(value).trim() === '' || !Number.isFinite(Number(value))) throw new Error(`Enter ${label}.`);
  const n = Number(value);
  if (min === Number.MIN_VALUE && n <= 0) throw new Error(`${label} must be greater than zero.`);
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}
export function percentage(obtained, total) {
  const maximum = number(total, 'total marks', Number.MIN_VALUE);
  return number(obtained, 'obtained marks', 0, maximum) / maximum * 100;
}
export function targetScore(current, assessed, final, target) {
  const done = number(assessed, 'marks assessed so far', 0);
  const earned = number(current, 'marks earned so far', 0, done);
  const available = number(final, 'remaining exam marks', Number.MIN_VALUE);
  const pct = number(target, 'target percentage', 0, 100);
  const needed = Math.max(0, (done + available) * pct / 100 - earned);
  if (!Number.isFinite(needed)) throw new Error('These inputs exceed the calculator range.');
  return { needed, available, possible: needed <= available, percentage: needed / available * 100 };
}
export function gpa(rows) {
  if (!rows.length) throw new Error('Add at least one course.');
  let credits = 0, points = 0;
  rows.forEach((row, i) => {
    const cr = number(row.credits, `course ${i + 1} credits`, Number.MIN_VALUE, 100);
    points += cr * number(row.points, `course ${i + 1} grade points`, 0, 4);
    credits += cr;
  });
  return { value: points / credits, credits };
}
export function aggregate(rows) {
  const weights = rows.map((r, i) => number(r.weight, `component ${i + 1} weight`, 0, 100));
  if (Math.abs(weights.reduce((a, b) => a + b, 0) - 100) > 1e-8) throw new Error('Weights must add up to 100%.');
  const parts = rows.map((r, i) => weights[i] === 0 ? 0 : percentage(r.obtained, r.total) * weights[i] / 100);
  return { value: parts.reduce((a, b) => a + b, 0), parts };
}
export function infusion(volume, duration, unit, factor) {
  const ml = number(volume, 'volume in mL', Number.MIN_VALUE);
  if (!['hours', 'minutes'].includes(unit)) throw new Error('Choose hours or minutes.');
  const minutes = number(duration, 'duration', Number.MIN_VALUE) * (unit === 'hours' ? 60 : 1);
  const drops = number(factor, 'drop factor', Number.MIN_VALUE);
  const hourly = ml / (minutes / 60), drip = ml * drops / minutes;
  if (!Number.isFinite(hourly) || !Number.isFinite(drip)) throw new Error('These inputs exceed the calculator range.');
  return { hourly, drip, roundedDrip: Math.round(drip), minutes };
}

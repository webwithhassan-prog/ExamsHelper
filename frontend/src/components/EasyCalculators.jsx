import React, { useState } from 'react';
import { percentage, targetScore, gpa, aggregate, infusion } from '../utils/calculators';

const field = 'mt-1 min-h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-white';
const button = 'min-h-11 rounded-xl border px-4 py-2 font-semibold disabled:opacity-50';
const format = n => Number(n.toFixed(4)).toLocaleString(undefined, { maximumFractionDigits: 4 });
const choices = [ ['percentage', 'Marks to percentage'], ['target', 'Marks needed in final'], ['gpa', 'Semester GPA'], ['merit', 'Weighted aggregate'], ['iv', 'IV rate practice'] ];
const examples = {
  percentage: { obtained: '72', total: '90' },
  target: { current: '28', assessed: '40', final: '60', target: '70' },
  gpa: { rows: [{ credits: '3', points: '3.7' }, { credits: '2', points: '3' }] },
  merit: { rows: [{ name: 'School', obtained: '990', total: '1100', weight: '10' }, { name: 'College', obtained: '990', total: '1100', weight: '40' }, { name: 'Entry test', obtained: '144', total: '180', weight: '50' }] },
  iv: { volume: '500', duration: '4', unit: 'hours', factor: '20' },
};
const blank = kind => {
  const copy = structuredClone(examples[kind]);
  if (copy.rows) copy.rows.forEach(row => Object.keys(row).forEach(key => { if (key !== 'name') row[key] = ''; }));
  else Object.keys(copy).forEach(key => { if (key !== 'unit') copy[key] = ''; });
  return copy;
};

export default function EasyCalculators({ initialKind = 'percentage', fixed = false }) {
  const [kind, setKind] = useState(initialKind);
  const [values, setValues] = useState(() => blank(initialKind));
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const change = (key, value) => { setValues(v => ({ ...v, [key]: value })); setResult(null); setError(''); };
  const rowChange = (i, key, value) => change('rows', values.rows.map((r, index) => index === i ? { ...r, [key]: value } : r));
  const input = (key, label, options = {}) => <label className="block min-w-0">{label}<input className={field} type="number" step="any" inputMode="decimal" value={values[key]} onChange={e => change(key, e.target.value)} {...options} /></label>;
  function calculate(e) {
    e.preventDefault(); setError(''); setResult(null);
    try {
      let answer, steps;
      if (kind === 'percentage') { answer = `${format(percentage(values.obtained, values.total))}%`; steps = `${values.obtained} ÷ ${values.total} × 100`; }
      if (kind === 'target') { const r = targetScore(values.current, values.assessed, values.final, values.target); answer = r.possible ? `${format(r.needed)} / ${r.available} marks needed` : 'Target exceeds the remaining marks'; steps = `(${values.assessed} + ${values.final}) × ${values.target}% − ${values.current} = ${format(r.needed)} marks. ${r.possible ? 'If only whole marks are awarded, round the required marks up.' : 'Choose a lower target or check your inputs.'}`; }
      if (kind === 'gpa') { const r = gpa(values.rows); answer = `${r.value.toFixed(2)} / 4.00 GPA`; steps = `Sum of (credits × grade points) ÷ ${format(r.credits)} credits. Use your institution’s actual grade points; this is a semester estimate.`; }
      if (kind === 'merit') { const r = aggregate(values.rows); answer = `${format(r.value)}% aggregate`; steps = `Weighted contributions: ${r.parts.map(format).join(' + ')}. This calculation does not establish eligibility or predict admission.`; }
      if (kind === 'iv') { const r = infusion(values.volume, values.duration, values.unit, values.factor); answer = `${format(r.hourly)} mL/hour · ${r.roundedDrip} drops/min`; steps = `${values.volume} mL ÷ ${format(r.minutes)} minutes × 60 = ${format(r.hourly)} mL/hour. Gravity rate: ${values.volume} × ${values.factor} ÷ ${format(r.minutes)} = ${format(r.drip)} drops/min, rounded to a whole drop.`; }
      setResult({ answer, steps });
    } catch (e) { setError(e.message); }
  }
  return <section className="space-y-5 text-slate-800 dark:text-slate-100">
    {!fixed && <label className="block font-semibold">What do you want to calculate?<select className={field} value={kind} onChange={e => { setKind(e.target.value); setValues(blank(e.target.value)); setResult(null); setError(''); }}>{choices.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>}
    <h3 className="text-lg font-bold">{choices.find(([id]) => id === kind)[1]}</h3>
    <p className="text-sm">Enter your values, then choose Calculate. Use an example to see how it works.</p>
    {kind === 'merit' && <p className="text-sm">Enter the weights from your institution’s current admission notice. Example weights are illustrative, not a verified policy for your batch.</p>}
    {kind === 'iv' && <p className="text-sm">For classroom arithmetic with a supplied volume, duration and tubing drop factor. This does not choose a dose or establish a safe patient infusion rate. <a className="underline" href="https://opentextbc.ca/nursingnumeracy/chapter/iv-flow-rates/" target="_blank" rel="noreferrer">Formula reference</a></p>}
    <form onSubmit={calculate} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {kind === 'percentage' && <>{input('obtained', 'Obtained marks')}{input('total', 'Total marks')}</>}
        {kind === 'target' && <>{input('current', 'Marks earned so far')}{input('assessed', 'Total marks assessed so far')}{input('final', 'Remaining exam marks')}{input('target', 'Target overall percentage (%)')}</>}
        {kind === 'iv' && <>{input('volume', 'Volume (mL)')}{input('duration', 'Duration')}<label>Duration unit<select className={field} value={values.unit} onChange={e => change('unit', e.target.value)}><option value="hours">Hours</option><option value="minutes">Minutes</option></select></label>{input('factor', 'Tubing drop factor (drops/mL)')}</>}
      </div>
      {values.rows?.map((row, i) => <fieldset key={i} className="rounded-xl border p-3"><legend className="px-1 font-semibold">{kind === 'gpa' ? `Course ${i + 1}` : row.name}</legend><div className="grid gap-3 sm:grid-cols-3">{(kind === 'gpa' ? [['credits', 'Credits'], ['points', 'Grade points (0–4)']] : [['obtained', 'Obtained marks'], ['total', 'Total marks'], ['weight', 'Weight (%)']]).map(([key, label]) => <label key={key}>{label}<input aria-label={`${kind === 'gpa' ? `Course ${i + 1}` : row.name} ${label}`} className={field} type="number" step="any" inputMode="decimal" value={row[key]} onChange={e => rowChange(i, key, e.target.value)} /></label>)}</div>{kind === 'gpa' && values.rows.length > 1 && <button type="button" className={`${button} mt-3`} onClick={() => change('rows', values.rows.filter((_, index) => index !== i))}>Remove course {i + 1}</button>}</fieldset>)}
      {kind === 'gpa' && <button type="button" className={button} disabled={values.rows.length >= 20} onClick={() => change('rows', [...values.rows, { credits: '', points: '' }])}>Add course</button>}
      <div className="flex flex-wrap gap-2"><button className={`${button} bg-indigo-600 text-white`}>Calculate</button><button type="button" className={button} onClick={() => { setValues(structuredClone(examples[kind])); setResult(null); setError(''); }}>Use example</button><button type="button" className={button} onClick={() => { setValues(blank(kind)); setResult(null); setError(''); }}>Clear</button></div>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-800">{error}</p>}
      {result && <div role="status" className="space-y-3 rounded-xl border border-indigo-300 bg-indigo-50 p-4 text-indigo-950 dark:bg-indigo-950 dark:text-indigo-100"><p className="break-words text-xl font-bold">{result.answer}</p><p className="break-words">{result.steps}</p></div>}
    </form>
  </section>;
}

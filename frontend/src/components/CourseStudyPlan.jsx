import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { catalogAPI } from '../api/client';

export default function CourseStudyPlan({ subject, onClose }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const dialog = useRef(null);
  useEffect(() => {
    let active = true;
    setData(null); setError('');
    dialog.current?.showModal();
    catalogAPI.getCoverage(subject.id).then(r => { if (active) setData(r.data); })
      .catch(() => { if (active) setError('The study plan could not be loaded. Close and try again.'); });
    return () => { active = false; };
  }, [subject.id]);
  return <dialog ref={dialog} onCancel={onClose} onClick={e => { if (e.target === dialog.current) onClose(); }}
    aria-labelledby="study-plan-title" className="m-auto max-h-[90vh] w-[min(48rem,95vw)] rounded-2xl bg-white p-6 text-slate-900 shadow-xl backdrop:bg-black/60 dark:bg-slate-900 dark:text-white">
    <div className="flex items-start justify-between gap-4">
      <h2 id="study-plan-title" className="text-xl font-bold">{subject.name}: study plan</h2>
      <button autoFocus onClick={onClose} className="rounded-lg border px-3 py-1" aria-label="Close study plan">Close</button>
    </div>
    {error && <p role="alert" className="mt-4 text-red-600">{error}</p>}
    {!data && !error && <p role="status" className="mt-4">Loading sources and lesson coverage…</p>}
    {data && <div className="mt-5 space-y-6">
      <p className="text-sm text-amber-700 dark:text-amber-300">{data.selection_required ? 'Your college must identify this elective before a subject-specific pack can be selected.' : data.coverage_note}</p>
      {!data.selection_required && <Link to={`/learning-plan?subject=${subject.id}`} className="inline-block rounded-lg bg-indigo-600 px-4 py-2 text-white">Set exam date and practise</Link>}
      {data.academic_coverage && <section className="space-y-2 rounded-xl border p-3">
        <h3 className="font-bold">Official outcome checklist</h3>
        <p className="text-sm">{data.academic_coverage.listed_outcomes ? `${data.academic_coverage.mapped_outcomes}/${data.academic_coverage.listed_outcomes} listed outcomes have a lesson and assessment. Scope: ${data.academic_coverage.scope.replaceAll('_', ' ')}.` : 'Official outcomes have not yet been transcribed and mapped for this course.'}</p>
        <p className="text-sm">Academic review: {data.academic_coverage.review_status.replaceAll('_', ' ')}</p>
        <ul className="space-y-2 text-sm">{data.academic_coverage.outcomes.map(o => <li key={o.code}><a href={o.source_url} target="_blank" rel="noreferrer" className="text-indigo-600 underline dark:text-indigo-300">{o.code}</a>: {o.description} — {o.status.replaceAll('_', ' ')}<span className="block text-slate-500">{o.source_locator}</span></li>)}</ul>
      </section>}
      <section><h3 className="font-bold">Reading and official assessments</h3>
        <ul className="mt-3 space-y-3">{data.resources.map(r => <li key={r.url} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
          <a href={r.url} target="_blank" rel="noreferrer" className="font-medium text-indigo-600 underline dark:text-indigo-300">{r.title} ↗</a>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{r.note}</p>
        </li>)}</ul>
      </section>
      <section><h3 className="font-bold">Study sequence</h3><ol className="mt-2 list-decimal space-y-2 pl-5 text-sm">{data.study_steps.map(s => <li key={s}>{s}</li>)}</ol></section>
      <section><h3 className="font-bold">Available revision objectives</h3>
        {data.objectives.length ? <ul className="mt-2 space-y-2 text-sm">{data.objectives.map((o,i) => <li key={`${o.unit_id}-${i}`}>
          {o.unit_id ? <Link className="text-indigo-600 underline dark:text-indigo-300" to={`/study/${subject.id}/unit/${o.unit_id}`}>{o.objective}</Link> : <span>{o.objective} — lesson not published</span>}
        </li>)}</ul> : <p className="mt-2 text-sm">No authored revision lessons are published for this course yet. Use the sources above with your teacher’s outline.</p>}
      </section>
      <p className="text-sm text-slate-500">These objectives describe the app’s lessons. They are not a certification that every official outcome is covered. External books and model assessments remain on their publishers’ websites.</p>
    </div>}
  </dialog>;
}

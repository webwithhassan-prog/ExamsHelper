import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Printer, FileCheck2 } from 'lucide-react';
import { catalogAPI, mcqAPI } from '../api/client';
import PassRequired from './PassRequired';

const field = 'mt-1 w-full min-h-11 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white';

/** Printable MCQ practice paper from published lessons. It never carries a university's name. */
export default function CustomPaperBuilderModal({ isOpen, onClose, initialSubjectId = null }) {
  const [subjects, setSubjects] = useState([]);
  const [subjectId, setSubjectId] = useState('');
  const [unitIds, setUnitIds] = useState([]);
  const [count, setCount] = useState(25);
  const [showKey, setShowKey] = useState(false);
  const [paper, setPaper] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [needsPass, setNeedsPass] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    catalogAPI.getSubjects({}).then(({ data }) => {
      const list = (Array.isArray(data) ? data : []).filter(s => s.units?.length && s.mcq_count);
      setSubjects(list);
      setSubjectId(current => current || String(list.find(s => String(s.id) === String(initialSubjectId))?.id || list[0]?.id || ''));
    }).catch(() => setError('Courses could not load. Please try again.'));
  }, [isOpen, initialSubjectId]);

  if (!isOpen) return null;
  const subject = subjects.find(s => String(s.id) === subjectId);

  async function makePaper() {
    setBusy(true); setError(''); setNeedsPass(false);
    try {
      const { data } = await mcqAPI.getPracticePaper({ subject_id: Number(subjectId), unit_ids: unitIds, count });
      setPaper(data);
      if (!data.length) setError('No questions are ready for these units yet.');
    } catch (err) {
      setPaper(null);
      if (err.response?.status === 403) setNeedsPass(true);
      else setError('The paper could not be made. Please try again.');
    } finally { setBusy(false); }
  }

  function printPaper() {
    window.__prepvault_allow_print = true;
    window.print();
    setTimeout(() => { window.__prepvault_allow_print = false; }, 1500);
  }

  // Rendered beside the app, so printing can leave the page behind it out.
  return createPortal(
    <div className="print-sheet fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/80 print:static print:block print:p-0 print:bg-white">
      <div role="dialog" aria-modal="true" aria-labelledby="paper-title" className="bg-white dark:bg-slate-900 w-full max-w-4xl max-h-[92vh] rounded-3xl flex flex-col overflow-hidden print:max-h-none print:max-w-none print:overflow-visible">
        <div className="p-4 flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 print:hidden">
          <h3 id="paper-title" className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><FileCheck2 className="w-5 h-5 text-brand-500" aria-hidden="true" />Make a practice paper</h3>
          <button type="button" onClick={onClose} aria-label="Close" className="min-h-11 min-w-11 grid place-items-center rounded-xl text-slate-500"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-4 sm:p-6 space-y-5 overflow-y-auto print:overflow-visible">
          <div className="space-y-4 print:hidden">
            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <label className="text-sm font-semibold min-w-0">Course
                <select className={field} value={subjectId} onChange={e => { setSubjectId(e.target.value); setUnitIds([]); setPaper(null); }}>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </label>
              <label className="text-sm font-semibold">Questions
                <select className={field} value={count} onChange={e => setCount(Number(e.target.value))}>
                  {[10, 25, 50].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
            </div>
            {subject && <fieldset>
              <legend className="text-sm font-semibold">Units (choose none for the whole course)</legend>
              <div className="mt-2 grid gap-x-4 sm:grid-cols-2">
                {subject.units.map(u => <label key={u.id} className="min-h-11 flex items-center gap-2 text-sm">
                  <input type="checkbox" className="w-4 h-4 shrink-0" checked={unitIds.includes(u.id)} onChange={e => setUnitIds(ids => e.target.checked ? [...ids, u.id] : ids.filter(id => id !== u.id))} />
                  <span>{u.unit_number}. {u.title}</span>
                </label>)}
              </div>
            </fieldset>}
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={makePaper} disabled={busy || !subjectId} className="min-h-11 px-4 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-bold disabled:opacity-50">{busy ? 'Making your paper…' : paper ? 'Make a new paper' : 'Make paper'}</button>
              {paper?.length > 0 && <>
                <button type="button" onClick={printPaper} className="min-h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold flex items-center gap-2"><Printer className="w-4 h-4" aria-hidden="true" />Print</button>
                <label className="min-h-11 flex items-center gap-2 text-sm"><input type="checkbox" className="w-4 h-4" checked={showKey} onChange={e => setShowKey(e.target.checked)} />Show answers</label>
              </>}
            </div>
            {error && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{error}</p>}
            {needsPass && <PassRequired>Printable practice papers need a pass. You can still practise the free units on screen.</PassRequired>}
          </div>
          {paper?.length > 0 && <article className="space-y-5 text-slate-900 dark:text-slate-100 print:text-black">
            <div className="border-b-2 border-current pb-3 space-y-2">
              <h2 className="text-xl font-bold">{subject?.name}</h2>
              <p className="text-sm">PrepVault practice paper. Not an official university paper. {paper.length} questions, 1 mark each.</p>
              <p className="text-sm">Name: ____________________ &nbsp; Date: ____________</p>
            </div>
            <ol className="space-y-5 text-sm">
              {paper.map((q, i) => <li key={q.id} className="break-inside-avoid space-y-1.5">
                <p className="font-semibold">{i + 1}. {q.stem}</p>
                <ul className="grid gap-1 pl-5 sm:grid-cols-2">
                  {['A', 'B', 'C', 'D'].map(k => <li key={k} className={showKey && q.correct_option === k ? 'font-bold' : ''}>{k}. {q[`option_${k.toLowerCase()}`]}</li>)}
                </ul>
                {showKey && <p className="pl-5">Answer: <strong>{q.correct_option}</strong></p>}
              </li>)}
            </ol>
          </article>}
        </div>
      </div>
    </div>,
    document.body
  );
}

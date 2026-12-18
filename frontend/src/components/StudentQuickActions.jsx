import React from 'react';
import { Link } from 'react-router-dom';

export default function StudentQuickActions() {
  const style = 'flex min-h-11 items-center justify-center rounded-xl border bg-white p-2 text-center text-sm font-semibold text-slate-800 hover:border-indigo-400 dark:bg-slate-900 dark:text-slate-100';
  return <nav aria-label="Student quick actions" className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
    <Link className={style} to="/explore">Find a lesson</Link>
    <Link className={style} to="/bsn-mcqs">BSN MCQ preparation</Link>
    <Link className={style} to="/learning-plan">Plan & continue</Link>
    <Link className={style} to="/simulator?mode=mistakes">Revise mistakes</Link>
    <Link className={style} to="/ai-lab">Ask study assistant</Link>
    <button className={style} onClick={() => window.dispatchEvent(new CustomEvent('prepvault-open-pocket-tools', { detail: { initialTab: 'quick' } }))}>Calculators</button>
    <button className={style} onClick={() => window.dispatchEvent(new CustomEvent('prepvault-open-study-report'))}>My study report</button>
  </nav>;
}

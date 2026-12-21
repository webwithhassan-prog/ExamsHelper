import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, GraduationCap, Timer, RotateCcw, ExternalLink, Search, AlertCircle } from 'lucide-react';
import client from '../api/client';
import SyllabusNotice from '../components/SyllabusNotice';
import { savedSemester } from '../utils/syllabusChoice';

const card = 'rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900';
const field = 'min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white';
const secondary = 'inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 text-sm font-semibold text-slate-700 hover:border-bsn hover:text-bsn-dark dark:border-slate-700 dark:text-slate-200 dark:hover:text-bsn-accent';
const primary = 'inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-bsn px-3.5 text-sm font-semibold text-white hover:bg-bsn-dark';

function HubSkeleton() {
  return (
    <div role="status" aria-label="Loading BSN practice" className="max-w-5xl mx-auto space-y-4 animate-pulse">
      <div className="h-8 w-64 rounded-lg bg-slate-200 dark:bg-slate-800" />
      <div className="h-28 rounded-2xl bg-slate-200 dark:bg-slate-800" />
      <div className="grid gap-4 md:grid-cols-2">{[1, 2, 3, 4].map(n => <div key={n} className="h-44 rounded-2xl bg-slate-200 dark:bg-slate-800" />)}</div>
      <span className="sr-only">Loading BSN practice…</span>
    </div>
  );
}

export default function BsnMcqPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [semester, setSemester] = useState(() => String(savedSemester() || 1));
  const [search, setSearch] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let alive = true;
    client.get('/mcq/bsn-preparation').then(({ data: result }) => {
      if (alive) { setData(result); setError(''); }
    }).catch(() => { if (alive) setError('Could not load your BSN question bank. Please try again.'); });
    return () => { alive = false; };
  }, [retry]);

  if (error) return (
    <div role="alert" className={`${card} max-w-xl mx-auto p-6 flex items-start gap-3`}>
      <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
      <div className="space-y-3">
        <p className="text-sm text-slate-800 dark:text-slate-200">{error}</p>
        <button className={secondary} onClick={() => { setError(''); setRetry(x => x + 1); }}>Retry</button>
      </div>
    </div>
  );
  if (!data) return <HubSkeleton />;

  const courses = data.courses.filter(c => (semester === 'all' || String(c.semester) === semester) && c.name.toLowerCase().includes(search.toLowerCase()));
  const total = courses.reduce((n, c) => n + c.available_unique_mcqs, 0);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-semibold text-bsn-dark dark:text-bsn-accent">Learn the concept. Explain the choice.</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">BSN MCQ preparation</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">{data.curriculum_label}</p>
      </header>
      <SyllabusNotice trackId={6} />

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <section className="rounded-2xl border border-bsn-border bg-bsn-light p-5 space-y-2 text-slate-900 dark:border-teal-900 dark:bg-teal-950/40 dark:text-slate-100" aria-label="UHS policy evidence">
          <h2 className="font-bold">What UHS has announced</h2>
          <p className="text-sm">{data.policy.summary}</p>
          <a className="inline-flex items-center gap-1 text-sm font-semibold text-bsn-dark underline dark:text-bsn-accent" href={data.policy.source_url} target="_blank" rel="noopener noreferrer">
            Read the official UHS source — page 10 <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
          <p className="text-xs text-slate-700 dark:text-slate-300">BSN paper length, timing, marking and batch-specific implementation are still being verified. The practice below is not an official-pattern mock.</p>
        </section>

        <section className={`${card} p-5 space-y-3`} aria-label="Daily practice routine">
          <h2 className="font-bold text-slate-900 dark:text-white">Your daily learning loop</h2>
          <ol className="list-decimal pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
            <li>Read the foundation and explain the mechanism in your own words.</li>
            <li>Attempt a small question set before viewing explanations.</li>
            <li>Explain why each wrong option fails; revisit the linked lesson.</li>
            <li>Practise under a timer after you understand the topic, then revise mistakes.</li>
          </ol>
          <Link className={secondary} to="/simulator?mode=mistakes"><RotateCcw className="w-4 h-4" aria-hidden="true" />Open my mistake notebook</Link>
          <p className="text-xs text-slate-500 dark:text-slate-400">Clinical skills and supervised practical assessments remain a separate part of your preparation.</p>
        </section>
      </div>

      <div className={`${card} p-4 flex flex-col sm:flex-row gap-3`}>
        <label className="flex flex-col gap-1 text-sm font-semibold text-slate-700 dark:text-slate-300 sm:w-48">Semester
          <select aria-label="Semester" className={field} value={semester} onChange={e => setSemester(e.target.value)}>
            <option value="all">All semesters</option>
            {Array.from({ length: 8 }, (_, i) => <option key={i} value={i + 1}>Semester {i + 1}</option>)}
          </select>
        </label>
        <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm font-semibold text-slate-700 dark:text-slate-300">Find a subject
          <span className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" aria-hidden="true" />
            <input className={`${field} pl-9`} value={search} onChange={e => setSearch(e.target.value)} placeholder="Anatomy, pharmacology…" />
          </span>
        </label>
      </div>

      <div className="space-y-1">
        <p aria-live="polite" className="text-sm font-semibold text-slate-800 dark:text-slate-200">{courses.length} subjects · {total} accessible question entries (deduplicated within each subject)</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{data.practice_scope}</p>
      </div>

      {!courses.length && (
        <p className={`${card} p-6 text-sm text-slate-600 dark:text-slate-400`}>No subjects match. Try another semester or clear the search.</p>
      )}

      <div className="grid gap-4 md:grid-cols-2">{courses.map(c => (
        <article key={c.id} className={`${card} min-w-0 p-5 flex flex-col gap-3`}>
          <div>
            <p className="text-xs font-semibold text-slate-500">Semester {c.semester}</p>
            <h2 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">{c.name}</h2>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300"><strong>{c.available_unique_mcqs}</strong> accessible MCQs · <strong>{c.published_lessons}</strong> lessons</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Easy {c.difficulty.Easy} · Medium {c.difficulty.Medium} · Hard {c.difficulty.Hard} — author-assigned labels</p>
          <div className="mt-auto flex flex-wrap gap-2 pt-1">
            {c.first_unit_id && <Link className={secondary} to={`/reader/${c.first_unit_id}`}><BookOpen className="w-4 h-4" aria-hidden="true" />Build foundations</Link>}
            {c.available_unique_mcqs > 0 ? <>
              <Link className={primary} to={`/simulator?subjectId=${c.id}&mode=tutor`}><GraduationCap className="w-4 h-4" aria-hidden="true" />Learn with MCQs</Link>
              <Link className={secondary} to={`/simulator?subjectId=${c.id}&mode=exam&practiceContext=bsn`}><Timer className="w-4 h-4" aria-hidden="true" />Timed practice</Link>
            </> : <p className="text-sm text-slate-600 dark:text-slate-400">No questions available with your current access. Start with the lessons; check your plan if needed.</p>}
          </div>
        </article>
      ))}</div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';

export default function BsnMcqPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [semester, setSemester] = useState('1');
  const [search, setSearch] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let alive = true;
    client.get('/mcq/bsn-preparation').then(({ data: result }) => {
      if (alive) { setData(result); setError(''); }
    }).catch(() => { if (alive) setError('Could not load your BSN question bank. Please try again.'); });
    return () => { alive = false; };
  }, [retry]);
  if (error) return <div role="alert" className="p-6">{error}<button className="ml-3 underline" onClick={() => { setError(''); setRetry(x => x + 1); }}>Retry</button></div>;
  if (!data) return <p role="status" className="p-6">Loading BSN practice…</p>;
  const courses = data.courses.filter(c => (semester === 'all' || String(c.semester) === semester) && c.name.toLowerCase().includes(search.toLowerCase()));
  const total = courses.reduce((n,c) => n + c.available_unique_mcqs, 0);
  const button = 'rounded-lg border px-3 py-2 text-sm font-semibold hover:bg-indigo-50 dark:hover:bg-slate-800';
  return <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
    <header className="space-y-2"><p className="font-semibold text-indigo-600">Learn the concept. Explain the choice.</p><h1 className="text-3xl font-bold">BSN MCQ preparation</h1><p>{data.curriculum_label}</p></header>
    <section className="rounded-xl border bg-indigo-50 p-4 text-slate-900 dark:bg-slate-900 dark:text-slate-100 space-y-2" aria-label="UHS policy evidence">
      <h2 className="font-bold">What UHS has announced</h2><p>{data.policy.summary}</p>
      <a className="underline" href={data.policy.source_url} target="_blank" rel="noopener noreferrer">Read the official UHS source — page 10</a>
      <p className="text-sm">BSN paper length, timing, marking and batch-specific implementation are still being verified. The practice below is not an official-pattern mock.</p>
    </section>
    <section className="rounded-xl border p-4 space-y-3" aria-label="Daily practice routine">
      <h2 className="text-lg font-bold">Your daily learning loop</h2>
      <ol className="list-decimal pl-5 space-y-1"><li>Read the foundation and explain the mechanism in your own words.</li><li>Attempt a small question set before viewing explanations.</li><li>Explain why each wrong option fails; revisit the linked lesson.</li><li>Practise under a timer after you understand the topic, then revise mistakes.</li></ol>
      <Link className="inline-block underline" to="/simulator?mode=mistakes">Open my mistake notebook</Link>
      <p className="text-sm">Clinical skills and supervised practical assessments remain a separate part of your preparation.</p>
    </section>
    <div className="flex flex-wrap gap-3">
      <label className="flex flex-col gap-1">Semester<select aria-label="Semester" className="rounded-lg border bg-white p-2 text-slate-900" value={semester} onChange={e=>setSemester(e.target.value)}><option value="all">All semesters</option>{Array.from({length:8},(_,i)=><option key={i} value={i+1}>Semester {i+1}</option>)}</select></label>
      <label className="flex min-w-0 flex-1 flex-col gap-1">Find a subject<input className="w-full rounded-lg border bg-white p-2 text-slate-900" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Anatomy, pharmacology…" /></label>
    </div>
    <p aria-live="polite">{courses.length} subjects · {total} accessible question entries (deduplicated within each subject)</p>
    <p className="text-sm text-slate-500">{data.practice_scope}</p>
    {!courses.length && <p>No subjects match. Try another semester or clear the search.</p>}
    <div className="grid gap-4 md:grid-cols-2">{courses.map(c=><article key={c.id} className="min-w-0 rounded-xl border p-4 space-y-3">
      <p className="text-sm text-slate-500">Semester {c.semester}</p><h2 className="text-lg font-bold">{c.name}</h2>
      <p>{c.available_unique_mcqs} accessible MCQs · {c.published_lessons} lessons</p>
      <p className="text-sm">Easy {c.difficulty.Easy} · Medium {c.difficulty.Medium} · Hard {c.difficulty.Hard} — author-assigned labels</p>
      <div className="flex flex-wrap gap-2">
        {c.first_unit_id && <Link className={button} to={`/reader/${c.first_unit_id}`}>Build foundations</Link>}
        {c.available_unique_mcqs > 0 ? <><Link className={button} to={`/simulator?subjectId=${c.id}&mode=tutor`}>Learn with MCQs</Link><Link className={button} to={`/simulator?subjectId=${c.id}&mode=exam&practiceContext=bsn`}>Timed practice</Link></> : <p className="text-sm">No questions available with your current access. Start with the lessons; check your plan if needed.</p>}
      </div>
    </article>)}</div>
  </main>;
}

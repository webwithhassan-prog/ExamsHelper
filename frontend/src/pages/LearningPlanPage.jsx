import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import ReviewLabel from '../components/ReviewLabel';

const field = 'w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-white';
const button = 'rounded-lg border border-indigo-400 px-4 py-2 font-medium disabled:opacity-50';
const errorText = e => typeof e.response?.data?.detail === 'string' ? e.response.data.detail : 'Could not complete the request. Please try again.';

export default function LearningPlanPage() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const [plans, setPlans] = useState([]);
  const [subjectId, setSubjectId] = useState(params.get('subject') || '');
  const [subject, setSubject] = useState(null);
  const [examDate, setExamDate] = useState('');
  const [minutes, setMinutes] = useState(40);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [notice, setNotice] = useState('');
  const [dailyBudget, setDailyBudget] = useState(60);
  const [dailyPlan, setDailyPlan] = useState(null);
  const [examReadiness, setExamReadiness] = useState(null);
  const [offline, setOffline] = useState(!navigator.onLine);
  const draftKey = user?.id ? `pv_practice_draft_${user.id}` : null;
  const clearDraft = () => { try { if (draftKey) sessionStorage.removeItem(draftKey); } catch {} };
  const loadPlans = async () => { setPlans((await client.get('/learning/plans')).data); setDailyPlan(null); };
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    window.addEventListener('online', update); window.addEventListener('offline', update);
    return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update); };
  }, []);
  useEffect(() => {
    if (!draftKey) return;
    let active = true;
    try {
      const draft = JSON.parse(sessionStorage.getItem(draftKey) || 'null');
      if (draft?.attempt_id && Date.now() - draft.saved_at < 86400000) {
        client.get(`/mcq/attempts/${draft.attempt_id}`).then(({ data }) => {
          if (!active) return;
          if (data.completed) { setResult(data.result); sessionStorage.removeItem(draftKey); return; }
          if (data.has_negative_marking) return;
          setQuiz({ ...data, subject_id: draft.subject_id }); setAnswers(draft.answers || {});
          setNotice('Your unfinished practice has been restored.');
        }).catch(e => { if (active) setError(e.response ? errorText(e) : 'Could not restore practice while disconnected. Reconnect and reload; the draft is retained.'); });
      }
    } catch { /* A corrupt or unavailable browser draft must not block studying. */ }
    return () => { active = false; };
  }, [draftKey]);
  useEffect(() => {
    if (!draftKey || !quiz) return;
    try { sessionStorage.setItem(draftKey, JSON.stringify({ attempt_id: quiz.attempt_id, subject_id: quiz.subject_id, answers, saved_at: Date.now() })); }
    catch { setNotice('Browser storage is unavailable. Keep this page open to retain unfinished answers.'); }
  }, [draftKey, quiz, answers]);
  useEffect(() => { let active = true;
    client.get('/learning/plans').then(r => { if (active) setPlans(r.data); }).catch(e => { if (active) setError(errorText(e)); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  useEffect(() => { let active = true; setSubject(null);
    if (subjectId) client.get(`/catalog/subjects/${subjectId}/coverage`).then(r => { if (active) setSubject(r.data); }).catch(e => { if (active) setError(errorText(e)); });
    return () => { active = false; };
  }, [subjectId]);
  const run = async action => { setError(''); setNotice(''); setBusy(true); try { await action(); } catch (e) { setError(errorText(e)); } finally { setBusy(false); } };
  const start = (id, mode, sourceQuestionId, count = 10) => run(async () => {
    const { data } = await client.post('/learning/practice', { subject_id: id, mode, limit: mode === 'followup' ? 1 : count, source_question_id: sourceQuestionId });
    setQuiz(data.questions.length ? { ...data, subject_id: id } : null); setAnswers({}); setResult(null); setNotice(data.message);
  });
  const submit = () => run(async () => {
    const { data } = await client.post('/mcq/submit-simulator', { attempt_id: quiz.attempt_id, has_negative_marking: false,
      answers: quiz.questions.map(q => ({ mcq_id: q.id, selected_option: answers[q.id] || null })) });
    setResult(data); clearDraft(); setQuiz(null); await loadPlans();
  });
  return <div className="mx-auto max-w-4xl space-y-6 pb-24">
    <h1 className="text-2xl font-bold">My study plan</h1>
    <p>Plan available lessons around your exam date. Diagnose gaps with original practice, then revisit questions that need work.</p>
    <Link to="/explore" className="text-indigo-600 underline dark:text-indigo-300">Choose a course in Explore → Study plan</Link>
    <details className="rounded-xl border p-4"><summary className="cursor-pointer font-semibold">MDCAT 2026 mock-exam availability</summary><button disabled={busy} className={`${button} mt-3`} onClick={() => run(async () => setExamReadiness((await client.get('/learning/exam-readiness')).data))}>Check question coverage</button>
      {examReadiness && <div className="mt-3 space-y-3"><p>{examReadiness.note}</p><a className="underline" href={examReadiness.source_url} target="_blank" rel="noreferrer">Official 2026 paper pattern</a><p>180 questions · no negative marking · difficulty target: 27 easy, 126 moderate, 27 difficult.</p><ul>{examReadiness.sections.map(s => <li key={s.subject}>{s.subject}: {s.available_unique} accessible unique questions / {s.required} required; {s.shortage} short. Full-scope review: {s.full_scope_reviewed ? 'recorded' : 'pending'}.</li>)}</ul></div>}
    </details>
    {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">{error}</p>}
    {offline && <p role="status" className="rounded-lg border p-3">You are offline. Keep answering the loaded practice; reconnect before submitting. Answers are saved in this tab when browser storage is available.</p>}
    {notice && <p role="status" className="rounded-lg border p-3">{notice}</p>}
    {!quiz && plans.length > 0 && <section className="space-y-3 rounded-xl border p-4">
      <h2 className="text-lg font-bold">One time budget for all courses</h2>
      <form className="flex flex-wrap items-end gap-3" onSubmit={e => { e.preventDefault(); run(async () => setDailyPlan((await client.get('/learning/daily-plan', { params: { minutes: Number(dailyBudget) } })).data)); }}>
        <label>Total study minutes today<input className={field} type="number" required min="20" max="480" value={dailyBudget} onChange={e => { setDailyBudget(e.target.value); setDailyPlan(null); }} /></label>
        <button className={button} disabled={busy}>Build today’s plan</button>
      </form>
      {dailyPlan && <div className="space-y-2"><p>{dailyPlan.allocated_minutes} of {dailyPlan.budget_minutes} minutes allocated.</p>
        {dailyPlan.expired_plans > 0 && <p>{dailyPlan.expired_plans} expired plans excluded. Update their exam dates to include them.</p>}
        <ol className="space-y-2">{dailyPlan.tasks.map((t, i) => <li key={i}>{t.subject_name} · {t.minutes} min — {t.kind === 'lesson' ? <Link className="underline" to={`/study/${t.subject_id}/unit/${t.unit_id}`}>{t.title}</Link> : <button disabled={busy} className={button} onClick={() => start(t.subject_id, 'due', undefined, t.question_count)}>Review due questions ({t.question_count})</button>}</li>)}</ol>
        {!dailyPlan.tasks.length && <p>No available tasks in your active plans.</p>}<p className="text-sm">{dailyPlan.note}</p></div>}
    </section>}
    {subject && !subject.selection_required && <form className="space-y-4 rounded-xl border p-4" onSubmit={e => { e.preventDefault(); run(async () => {
      await client.put('/learning/plans', { subject_id: Number(subjectId), exam_date: examDate, daily_minutes: Number(minutes) }); await loadPlans(); setNotice('Study plan saved.');
    }); }}>
      <h2 className="text-lg font-bold">{subject.subject_name}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>Exam date<input required type="date" value={examDate} onChange={e => setExamDate(e.target.value)} className={field} /></label>
        <label>Lesson time per day (minutes)<input required type="number" min="20" max="240" value={minutes} onChange={e => setMinutes(e.target.value)} className={field} /></label>
      </div>
      <button disabled={busy} className={button}>Save plan</button>
      <button type="button" disabled={busy || !!quiz} className={`${button} ml-2`} onClick={() => start(Number(subjectId), 'diagnostic')}>Try diagnostic practice</button>
    </form>}
    {loading && <p role="status">Loading your plans…</p>}
    {!loading && !plans.length && <p>No saved plans yet. Select a course to begin.</p>}
    {!quiz && plans.map(p => <section key={p.subject_id} className="space-y-3 rounded-xl border p-4">
      <h2 className="text-lg font-bold">{p.subject_name}</h2>
      <p>Exam: {p.exam_date} · {p.daily_minutes} min/day · {p.remaining_lessons} lessons remaining</p>
      {p.available_lessons > 0 && <div>
        <label className="block" htmlFor={`progress-${p.subject_id}`}>{p.completed_lessons} of {p.available_lessons} available lessons marked complete</label>
        <progress id={`progress-${p.subject_id}`} className="w-full accent-indigo-600" max={p.available_lessons} value={p.completed_lessons} />
      </div>}
      {p.locked_lessons > 0 && <p>{p.locked_lessons} published lessons are outside your current access and are excluded from this schedule.</p>}
      {p.available_lessons === 0 && <p>No lessons are currently available with your access. <Link className="underline" to="/explore">Check course access in Explore</Link>.</p>}
      {p.available_lessons > 0 && p.remaining_lessons === 0 && <p>All available lessons are marked complete. Use practice to check your understanding; missing syllabus topics may still need study.</p>}
      {p.exam_passed ? <p className="text-amber-700 dark:text-amber-300">Your exam date has passed. Edit the plan to schedule a new revision period.</p> : p.today_lessons > 0 && <p>Today’s lesson target: {p.today_lessons}. Question review takes additional time.</p>}
      <p>{p.due_questions} questions due · {p.weak_questions} last answered incorrectly or skipped</p>
      {!p.exam_passed && p.overflow_lessons > 0 && <p className="text-amber-700 dark:text-amber-300">{p.overflow_lessons} lessons will fall after your exam. Increase your daily time or adjust the date.</p>}
      <div className="flex flex-wrap gap-2">
        {p.schedule.length > 0 && <Link className={button} to={`/study/${p.subject_id}/unit/${p.schedule[0].unit_id}`}>Continue studying</Link>}
        <button disabled={busy} className={button} onClick={() => start(p.subject_id, 'diagnostic')}>Diagnostic</button>
        <button disabled={busy || !p.due_questions} className={button} onClick={() => start(p.subject_id, 'due')}>Review due</button>
        <button disabled={busy || !p.weak_questions} className={button} onClick={() => start(p.subject_id, 'weak')}>Weak questions</button>
        <button disabled={busy} className={button} onClick={() => { setSubjectId(String(p.subject_id)); setExamDate(p.exam_date); setMinutes(p.daily_minutes); }}>Edit plan</button>
        <button disabled={busy} className={button} onClick={() => run(async () => { await client.delete(`/learning/plans/${p.subject_id}`); await loadPlans(); })}>Remove plan</button>
      </div>
      <details><summary className="cursor-pointer font-medium">Lesson schedule</summary><ol className="mt-3 space-y-2">{p.schedule.map(u => <li key={u.unit_id} className="break-words">
        {u.date}{!u.fits_before_exam && ' (after exam)'} — <Link className="text-indigo-600 underline dark:text-indigo-300" to={`/study/${p.subject_id}/unit/${u.unit_id}`}>{u.title}</Link>
      </li>)}</ol></details>
      <p className="text-sm text-slate-500 dark:text-slate-400">{p.note}</p>
    </section>)}
    {quiz && <section className="space-y-5 rounded-xl border p-4" aria-label="Diagnostic and review questions">
      <h2 className="text-lg font-bold">Practice sample · {quiz.questions.length} questions</h2>
      {quiz.questions.map((q, i) => <fieldset key={q.id} className="space-y-2"><legend className="mb-2 font-semibold">{i + 1}. {q.stem}</legend>
        {['A', 'B', 'C', 'D'].map(letter => <label key={letter} className="flex cursor-pointer items-start gap-3 rounded-lg border p-3">
          <input type="radio" name={`q-${q.id}`} value={letter} checked={answers[q.id] === letter} onChange={() => setAnswers(a => ({ ...a, [q.id]: letter }))} />
          <span>{letter}. {q[`option_${letter.toLowerCase()}`]}</span>
        </label>)}
      </fieldset>)}
      <p>Unanswered questions are recorded for review. No negative marking.</p>
      <button disabled={busy} className={button} onClick={submit}>Submit practice</button>
      <button disabled={busy} className={`${button} ml-2`} onClick={() => { clearDraft(); setQuiz(null); }}>Discard practice</button>
    </section>}
    {result && <section className="space-y-3 rounded-xl border p-4" aria-live="polite">
      <h2 className="text-lg font-bold">{result.correct_count}/{result.total_questions} correct on this sample</h2>
      <p>Review dates update from verified results: 1, 3, 7, 14, then 30 days for correct answers on separate days. Incorrect or skipped answers return in one day. This is a practice schedule, not proof of mastery.</p>
      {result.results.map(q => <div key={q.mcq_id} className="border-t pt-3"><p className="font-medium">{q.is_correct ? 'Correct' : 'Review'}: {q.stem}</p><p>Your answer: {q.selected_option || 'Skipped'} · Correct: {q.correct_option} — {q[`option_${q.correct_option.toLowerCase()}`]}</p><p className="mt-1 whitespace-pre-line">{q.explanation}</p><ReviewLabel label={q.review_label} />
        {!q.is_correct && q.unit_id && q.subject_id && <div className="mt-3 flex flex-wrap gap-2"><Link className={button} to={`/study/${q.subject_id}/unit/${q.unit_id}`}>Study this explanation</Link><button disabled={busy} className={button} onClick={() => start(q.subject_id, 'followup', q.mcq_id)}>Try a different question</button></div>}
      </div>)}
    </section>}
  </div>;
}

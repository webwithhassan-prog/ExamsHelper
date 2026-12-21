import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import client from '../api/client';
import PassRequired from './PassRequired';

const field = 'min-h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white p-3 text-base text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-white';
const button = 'min-h-11 rounded-xl border px-3 py-2 text-sm font-semibold disabled:opacity-50';
const modes = [['explain', 'Explain simply', 'Explain the main idea step by step.'], ['hint', 'Give me a hint', 'Give me a hint for the lesson practice task.'], ['quiz', 'Quiz me', 'Ask me one question from this lesson.'], ['feedback', 'Check my reasoning', ''], ['summary', 'Quick revision', 'Summarize the main ideas and assumptions.']];

export default function StudyTutor({ unitId, unitTitle, initialQuery = '' }) {
  const [selected, setSelected] = useState(unitId ? { id: unitId, title: unitTitle } : null);
  const [search, setSearch] = useState('');
  const [matches, setMatches] = useState([]);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState(initialQuery);
  const [language, setLanguage] = useState('english');
  const [mode, setMode] = useState('explain');
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState(null);
  const controller = useRef(null), responseRef = useRef(null);
  useEffect(() => { let active = true; client.get('/ai/status').then(r => { if (active) setStatus(r.data); }).catch(() => { if (active) setStatus(null); }); return () => { active = false; controller.current?.abort(); }; }, []);
  useEffect(() => { if (initialQuery) setQuery(initialQuery); }, [initialQuery]);
  useEffect(() => {
    if (unitId || search.trim().length < 2) { setMatches([]); return; }
    const abort = new AbortController();
    const timer = setTimeout(() => {
      setSearching(true);
      client.get('/catalog/search', { params: { q: search, limit: 50 }, signal: abort.signal }).then(r => setMatches(r.data.filter(x => x.type === 'unit'))).catch(e => { if (e.code !== 'ERR_CANCELED') setError('Search could not load. Please retry.'); }).finally(() => { if (!abort.signal.aborted) setSearching(false); });
    }, 250);
    return () => { clearTimeout(timer); abort.abort(); };
  }, [search, unitId]);
  async function send(e) {
    e.preventDefault();
    if (!selected || !query.trim() || busy) return;
    setError(''); setBusy(true);
    const abort = new AbortController(); controller.current = abort;
    const question = query.trim();
    try {
      const history = messages.slice(-6).map(m => ({ role: m.role, text: m.text.slice(0, 2000) }));
      const { data } = await client.post('/ai/explain', { unit_id: selected.id, query: question, language, mode, comprehension_level: 'beginner', history }, { signal: abort.signal, timeout: 25000 });
      setMessages(previous => [...previous, { role: 'user', text: question }, { role: 'assistant', text: data.explanation_markdown, source: data.source, sources: data.sources || [], generated: data.generated }].slice(-12));
      setQuery('');
      requestAnimationFrame(() => responseRef.current?.focus());
    } catch (e) {
      if (e.code !== 'ERR_CANCELED') setError(typeof e.response?.data?.detail === 'string' ? e.response.data.detail : 'Could not get a response. Your question is still here; reconnect and try again.');
    } finally { if (controller.current === abort) { controller.current = null; setBusy(false); } }
  }
  return <section className="space-y-4" aria-label="Lesson study assistant">
    <h2 className="text-xl font-bold">Your lesson study assistant</h2>
    <p className="text-sm">Ask for an explanation, try a hint, or check your reasoning. Answers use the selected lesson; academic and clinical review may still be pending.</p>
    <p role="status" className="rounded-xl border p-3 text-sm">{status ? status.generation_configured ? 'AI generation is configured. Your question and recent conversation are sent with the lesson for explanation.' : 'Reference mode: lesson excerpts and practice prompts are available. Generated explanations and translations are not configured.' : 'Checking tutor availability. You can still try a lesson question.'}</p>
    {status?.pass_required && <PassRequired>AI-written answers need a pass. Without one, the assistant shows the matching parts of your lesson for free.</PassRequired>}
    {!unitId && <div className="space-y-2"><label className="block">Find your lesson<input className={field} placeholder="Search a topic, such as vectors or SQL" value={search} onChange={e => setSearch(e.target.value)} disabled={busy} /></label>
      {searching && <p role="status">Finding lessons…</p>}
      <div className="max-h-52 space-y-2 overflow-y-auto">{matches.map(m => <button key={m.id} disabled={busy} className={`${button} block w-full text-left`} onClick={() => { setSelected(m); setMessages([]); setMatches([]); setError(''); }}>{m.title}<span className="block text-xs">{m.subtitle}</span></button>)}</div>
      {!searching && search.trim().length >= 2 && !matches.length && !selected && <p>No matching lesson selected. Try a shorter topic name.</p>}
    </div>}
    {selected && <p className="break-words font-semibold">Current lesson: {selected.title}</p>}
    <div className="flex flex-wrap gap-2">{modes.map(([id, title, prompt]) => <button key={id} className={button} aria-pressed={mode === id} disabled={busy} onClick={() => { setMode(id); if (prompt) setQuery(prompt); }}>{title}</button>)}</div>
    <label className="block">Reply language<select className={field} value={language} onChange={e => setLanguage(e.target.value)} disabled={busy}><option value="english">English</option><option value="roman_urdu">Roman Urdu</option><option value="urdu">Urdu</option></select></label>
    <div className="space-y-3">{messages.map((m, i) => <article key={i} className={`rounded-xl border p-3 ${m.role === 'user' ? 'bg-indigo-50 dark:bg-indigo-950' : ''}`}>
      <p className="mb-2 text-xs font-semibold">{m.role === 'user' ? 'You' : m.source}</p>
      <div dir="auto" className="prose prose-sm max-w-none break-words dark:prose-invert [&_pre]:max-w-full [&_pre]:overflow-x-auto"><ReactMarkdown components={{ a: ({ children }) => <span>{children}</span> }}>{m.text}</ReactMarkdown></div>
      {m.sources?.length > 0 && <div className="mt-3 flex flex-wrap gap-3 text-sm">{m.sources.map(s => <a key={s.url} className="underline" href={s.url} target={s.url.startsWith('https://') ? '_blank' : undefined} rel="noreferrer">{s.title}</a>)}</div>}
    </article>)}</div>
    <div ref={responseRef} tabIndex="-1" aria-live="polite" className="text-sm">{busy ? 'Preparing study help…' : messages.length ? 'Response ready. You can ask a follow-up question.' : ''}</div>
    {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-800">{error}</p>}
    <form onSubmit={send} className="space-y-3"><label className="block">{mode === 'feedback' ? 'Your attempt and reasoning' : 'Your question'}<textarea className={field} rows="3" maxLength="2000" required value={query} onChange={e => setQuery(e.target.value)} placeholder={mode === 'feedback' ? 'Show your steps and tell me where you are unsure…' : 'What would you like to understand?'} /></label>
      <div className="flex flex-wrap gap-2"><button className={`${button} bg-indigo-600 text-white`} disabled={busy || !selected || !query.trim()}>Ask study assistant</button>{busy && <button type="button" className={button} onClick={() => controller.current?.abort()}>Cancel request</button>}<button type="button" className={button} disabled={busy || !messages.length} onClick={() => { setMessages([]); setError(''); }}>Clear conversation</button></div>
    </form>
  </section>;
}

import React, { useState } from 'react';
import client from '../api/client';

export default function AcademicReviewPanel() {
  const [id, setId] = useState('');
  const [loadedId, setLoadedId] = useState(null);
  const [data, setData] = useState(null);
  const [mapping, setMapping] = useState('');
  const [name, setName] = useState('');
  const [qualification, setQualification] = useState('');
  const [evidence, setEvidence] = useState('');
  const [decision, setDecision] = useState('changes_requested');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [queue, setQueue] = useState([]);
  const [search, setSearch] = useState('');
  const field = 'w-full rounded-lg border bg-white p-3 text-slate-900 dark:bg-slate-800 dark:text-white';
  const run = async fn => { setBusy(true); setNotice(''); try { await fn(); } catch (e) {
    setNotice(typeof e.response?.data?.detail === 'string' ? e.response.data.detail : e.message || 'Request failed. Check the entered fields.');
  } finally { setBusy(false); } };
  const load = async target => {
    const { data: next } = await client.get(`/admin/academic/subjects/${target}`);
    setLoadedId(target); setData(next);
    setMapping(JSON.stringify({ expected_revision: next.revision, scope: next.scope === 'not_transcribed' ? 'sample' : next.scope,
      outcomes: next.outcomes.map(({ status: _status, ...outcome }) => outcome) }, null, 2));
  };
  return <section className="my-6 space-y-4 rounded-xl border p-4">
    <h2 className="text-xl font-bold">Academic outcome mapping and review</h2>
    <p>Transcribe official outcomes with page or section references, then map published lesson and question IDs. Record a faculty decision only after receiving that reviewer’s actual assessment. This does not verify their identity or credentials automatically.</p>
    <button disabled={busy} className="rounded-lg border px-4 py-3" onClick={() => run(async () => setQueue((await client.get('/admin/academic/queue')).data))}>Load academic review queue</button>
    {queue.length > 0 && <div className="space-y-3"><label className="block">Find a course or curriculum<input className={field} value={search} onChange={e => setSearch(e.target.value)} /></label><div className="max-h-72 space-y-2 overflow-y-auto">{queue.filter(c => `${c.name} ${c.code} ${c.curriculum_id}`.toLowerCase().includes(search.toLowerCase())).map(c => <button key={c.subject_id} disabled={busy || c.selection_required} className="block w-full rounded-lg border p-3 text-left disabled:opacity-50" onClick={() => run(async () => { setId(String(c.subject_id)); await load(c.subject_id); })}><strong>{c.name} · {c.code}</strong><span className="block break-words text-sm">{c.curriculum_id} · {c.selection_required ? 'Elective selection required' : `${c.scope} · ${c.mapped_outcomes}/${c.listed_outcomes} listed outcomes mapped · ${c.review_status}`}</span></button>)}</div></div>}
    <form className="flex flex-wrap items-end gap-3" onSubmit={e => { e.preventDefault(); run(() => load(Number(id))); }}>
      <label>Course ID<input required type="number" min="1" value={id} onChange={e => setId(e.target.value)} className={field} /></label>
      <button disabled={busy} className="rounded-lg border px-4 py-3">Load course</button>
    </form>
    {notice && <p role="status" className="whitespace-pre-wrap break-words">{notice}</p>}
    {data && <div className="space-y-4">
      <h3 className="font-bold">{data.subject_name} · Course {loadedId} · Review: {data.review_status}</h3>
      <details><summary>Available lesson and question IDs</summary><pre className="max-h-64 overflow-auto whitespace-pre-wrap text-xs">{JSON.stringify({ units: data.units, questions: data.questions }, null, 2)}</pre></details>
      <p className="text-sm">Each outcome requires code, description, source_url, source_locator, unit_ids and question_ids. Empty mapping lists make gaps visible. Use scope “sample” until the entire official outline has been transcribed.</p>
      <label className="block">Outcome manifest (JSON)<textarea rows="14" value={mapping} onChange={e => setMapping(e.target.value)} className={`${field} font-mono text-sm`} /></label>
      <button disabled={busy} className="rounded-lg border px-4 py-2" onClick={() => run(async () => {
        await client.put(`/admin/academic/subjects/${loadedId}/outcomes`, JSON.parse(mapping)); await load(loadedId); setNotice('Mapping saved. Previous reviews are retained and marked outdated when content changes.');
      })}>Save outcome mapping</button>
      <form className="space-y-3 border-t pt-4" onSubmit={e => { e.preventDefault(); run(async () => {
        await client.post(`/admin/academic/subjects/${loadedId}/reviews`, { content_digest: data.content_digest, reviewer_name: name, qualification, evidence, decision });
        await load(loadedId); setNotice('Reviewer decision recorded.');
      }); }}>
        <label className="block">Faculty reviewer name<input required minLength="3" maxLength="150" value={name} onChange={e => setName(e.target.value)} className={field} /></label>
        <label className="block">Relevant qualification and institution<input required minLength="10" maxLength="300" value={qualification} onChange={e => setQualification(e.target.value)} className={field} /></label>
        <label className="block">Review evidence and scope<textarea required minLength="30" maxLength="5000" value={evidence} onChange={e => setEvidence(e.target.value)} className={field} /></label>
        <label className="block">Decision<select value={decision} onChange={e => setDecision(e.target.value)} className={field}><option value="changes_requested">Changes requested</option><option value="approved">Listed scope approved by reviewer</option></select></label>
        <button disabled={busy} className="rounded-lg border px-4 py-2">Record faculty decision</button>
      </form>
    </div>}
  </section>;
}

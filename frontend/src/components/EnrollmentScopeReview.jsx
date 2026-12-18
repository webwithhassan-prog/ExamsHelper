import React, { useEffect, useState } from 'react';
import { adminAPI } from '../api/client';

export default function EnrollmentScopeReview() {
  const [rows,setRows] = useState([]);
  const [selected,setSelected] = useState('');
  const [track,setTrack] = useState('6');
  const [level,setLevel] = useState('1');
  const [evidence,setEvidence] = useState('');
  const [message,setMessage] = useState('');
  const [busy,setBusy] = useState(false);
  useEffect(() => { adminAPI.getScopeReviews().then(r=>setRows(r.data)).catch(()=>setMessage('Could not load legacy purchase reviews.')); },[]);
  const save = async e => {
    e.preventDefault(); setBusy(true); setMessage('');
    try {
      await adminAPI.resolveScope(selected,{track_id:Number(track),level:Number(level),evidence});
      setRows(rows.filter(r=>String(r.id)!==selected)); setSelected(''); setEvidence('');
      setMessage('Recorded purchase scope restored. Original access dates were preserved.');
    } catch(err) { setMessage(err.response?.data?.detail || 'Scope review failed.'); }
    finally { setBusy(false); }
  };
  if(!rows.length && !message) return null;
  return <section className="rounded-xl border border-amber-300 bg-white p-4 dark:bg-slate-900">
    <h3 className="font-bold">Legacy purchases needing scope review ({rows.length})</h3>
    <p className="mt-1 text-sm text-slate-500">Confirm the purchased program and semester from the receipt or original agreement. A student’s current profile is not purchase evidence. This does not extend or shorten the original dates.</p>
    {!!rows.length && <form onSubmit={save} className="mt-3 flex flex-wrap items-end gap-3">
      <label className="text-sm">Enrollment<select required value={selected} onChange={e=>setSelected(e.target.value)} className="block rounded border bg-transparent p-2">
        <option value="">Choose a record</option>{rows.map(r=><option key={r.id} value={r.id}>#{r.id} · user {r.user_id} · payment {r.payment_id ?? 'missing'} · {r.plan}</option>)}
      </select></label>
      <label className="text-sm">Program<select value={track} onChange={e=>setTrack(e.target.value)} className="block rounded border bg-transparent p-2"><option value="6">BS Nursing</option><option value="7">BS Computer Science</option></select></label>
      <label className="text-sm">Semester<select value={level} onChange={e=>setLevel(e.target.value)} className="block rounded border bg-transparent p-2">{[1,2,3,4,5,6,7,8].map(n=><option key={n} value={n}>{n}</option>)}</select></label>
      <label className="min-w-64 flex-1 text-sm">Evidence checked<input required minLength={10} maxLength={2000} value={evidence} onChange={e=>setEvidence(e.target.value)} className="block w-full rounded border bg-transparent p-2" placeholder="Receipt or agreement reference and confirmed scope" /></label>
      <button disabled={busy || !selected} className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">{busy?'Saving…':'Record verified scope'}</button>
    </form>}
    {message && <p role="status" className="mt-2 text-sm">{message}</p>}
  </section>;
}
